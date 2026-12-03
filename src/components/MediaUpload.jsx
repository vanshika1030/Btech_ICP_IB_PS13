import { useState, useRef } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import imageCompression from 'browser-image-compression';
import {
  UploadCloud,
  Plus,
  X,
  GripVertical,
  ImagePlus,
  Film,
  Check,
  LoaderCircle,
  Image,
} from 'lucide-react';
import { Button } from './UI';
import { api, post, del, assetUrl } from '../lib/api';
import { useApp } from '../lib/context';

function UploadItem({ item, onRemove, onCaption }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  return (
    <div
      className={`upload-item ${isDragging ? 'dragging' : ''}`}
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="upload-thumbnail">
        {item.type === 'video' ? (
          <video src={item.url} preload="metadata" muted />
        ) : (
          <img src={assetUrl(item, 400)} alt={item.caption || 'Uploaded memory'} />
        )}
        <button
          type="button"
          className="upload-drag"
          {...attributes}
          {...listeners}
          aria-label="Reorder media"
        >
          <GripVertical size={15} />
        </button>
        <button
          type="button"
          className="upload-remove"
          onClick={() => onRemove(item.id)}
          aria-label="Remove media"
        >
          <X size={14} />
        </button>
        {item.type === 'video' && (
          <span className="video-chip">
            <Film size={12} />
            {Math.round(item.duration || 0)}s
          </span>
        )}
      </div>
      <input
        aria-label="Photo caption"
        placeholder="A little caption…"
        value={item.caption || ''}
        onChange={(e) => onCaption(item.id, e.target.value)}
        maxLength={150}
      />
    </div>
  );
}
function xhrUpload(url, body, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.withCredentials = url.startsWith('/');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      let data;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        return reject(new Error('Upload returned an unreadable response.'));
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else
        reject(
          new Error(
            data.error?.message || data.error?.message || 'Upload failed. Please try again.',
          ),
        );
    };
    xhr.onerror = () =>
      reject(new Error('Upload interrupted. Check your connection and try again.'));
    xhr.timeout = 180000;
    xhr.ontimeout = () => reject(new Error('This upload took too long. Try a smaller file.'));
    xhr.send(body);
  });
}
export default function MediaUpload({ media, onChange }) {
  const { toast } = useApp();
  const [uploads, setUploads] = useState([]),
    [dragging, setDragging] = useState(false),
    [busy, setBusy] = useState(false),
    [sampleBusy, setSampleBusy] = useState(false);
  const input = useRef();
  const latest = useRef(media);
  latest.current = media;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const images = media.filter((m) => m.type === 'image').length,
    videos = media.filter((m) => m.type === 'video').length;
  function progress(id, update) {
    setUploads((list) => list.map((u) => (u.id === id ? { ...u, ...update } : u)));
  }
  async function addFiles(files) {
    if (busy) return;
    setBusy(true);
    for (const original of Array.from(files)) {
      const type = original.type.startsWith('video/') ? 'video' : 'image';
      const limit = type === 'image' ? 15 : 2;
      if (latest.current.filter((m) => m.type === type).length >= limit) {
        toast(`Use up to ${limit} ${type === 'image' ? 'photos' : 'videos'}.`, 'error');
        continue;
      }
      if (!/\.(jpe?g|png|webp|heic|heif|mp4)$/i.test(original.name)) {
        toast('Choose JPG, PNG, WEBP, HEIC, or MP4 files.', 'error');
        continue;
      }
      if (original.size > (type === 'image' ? 8 : 50) * 1024 * 1024) {
        toast(
          `${original.name} is too large. ${type === 'image' ? '8 MB per photo' : '50 MB per video'}.`,
          'error',
        );
        continue;
      }
      const id = crypto.randomUUID();
      setUploads((list) => [...list, { id, name: original.name, progress: 0, state: 'Preparing' }]);
      try {
        let file = original;
        if (type === 'image' && !/heic|heif/i.test(original.type + original.name))
          file = await imageCompression(original, {
            maxSizeMB: 1.3,
            maxWidthOrHeight: 2400,
            useWebWorker: true,
            onProgress: (p) =>
              progress(id, { progress: Math.round(p * 0.15), state: 'Making it lighter' }),
          });
        if (type === 'video') {
          const duration = await new Promise((resolve, reject) => {
            const v = document.createElement('video');
            const url = URL.createObjectURL(file);
            v.preload = 'metadata';
            v.onloadedmetadata = () => {
              URL.revokeObjectURL(url);
              resolve(v.duration);
            };
            v.onerror = () => {
              URL.revokeObjectURL(url);
              reject(new Error('This video could not be read. Use a valid MP4.'));
            };
            v.src = url;
          });
          if (!Number.isFinite(duration) || duration > 60)
            throw new Error('Keep each video to 60 seconds or less.');
        }
        const signature = await post('/uploads/sign');
        const body = new FormData();
        body.append('file', file);
        let asset;
        progress(id, { state: 'Uploading', progress: 15 });
        if (signature.mode === 'cloudinary') {
          for (const key of ['timestamp', 'folder', 'signature']) body.append(key, signature[key]);
          body.append('api_key', signature.apiKey);
          const result = await xhrUpload(
            `https://api.cloudinary.com/v1_1/${signature.cloudName}/${type}/upload`,
            body,
            (p) => progress(id, { progress: 15 + Math.round(p * 0.8) }),
          );
          asset = await post('/media', { publicId: result.public_id, type });
        } else {
          const result = await xhrUpload(signature.uploadUrl, body, (p) =>
            progress(id, { progress: 15 + Math.round(p * 0.8) }),
          );
          asset = result.data;
        }
        const next = [...latest.current, { ...asset, caption: '', order: latest.current.length }];
        latest.current = next;
        onChange(next);
        progress(id, { state: 'Done', progress: 100 });
      } catch (e) {
        progress(id, { state: 'Failed', error: e.message });
        toast(e.message, 'error');
      }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    setTimeout(() => setUploads((list) => list.filter((u) => u.state === 'Failed')), 2500);
  }
  async function samples() {
    setSampleBusy(true);
    try {
      const data = await post('/uploads/samples', { count: Math.min(3, 15 - images) });
      const next = [
        ...latest.current,
        ...data.map((a, i) => ({ ...a, caption: '', order: latest.current.length + i })),
      ];
      latest.current = next;
      onChange(next);
      toast('Three little sample memories, ready to play with.');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSampleBusy(false);
    }
  }
  return (
    <div className="media-step">
      <div
        className={`dropzone ${dragging ? 'drag-over' : ''} ${busy ? 'uploading' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <div className="dropzone-icon">
          <ImagePlus size={29} strokeWidth={1.4} />
        </div>
        <h3>
          The good days. The blurry ones.
          <br />
          The ones that feel like <em>them.</em>
        </h3>
        <p>Drop your favourite photos & videos here</p>
        <Button
          variant="secondary"
          type="button"
          loading={busy}
          onClick={() => input.current.click()}
        >
          <Plus size={16} />
          Choose your memories
        </Button>
        <input
          ref={input}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.heic,.heif,.mp4"
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
        <small>
          JPG, PNG, WEBP, HEIC · 8 MB / photo
          <br />
          MP4 · 50 MB / video · up to 60 seconds
        </small>
      </div>
      <div className="media-count-row">
        <span>
          <Image size={15} />
          {images} / 15 photos <span>·</span>
          <Film size={15} />
          {videos} / 2 videos
        </span>
        <button
          className="text-link"
          type="button"
          disabled={sampleBusy || busy || images >= 15}
          onClick={samples}
        >
          {sampleBusy ? 'Adding…' : 'Try with sample photos'}
        </button>
      </div>
      {uploads.length > 0 && (
        <div className="upload-progress-list">
          {uploads.map((u) => (
            <div
              key={u.id}
              className={`upload-progress-item ${u.state === 'Failed' ? 'failed' : ''}`}
            >
              <div>
                <span>{u.name}</span>
                <small>{u.error || `${u.state} ${u.progress}%`}</small>
              </div>
              <div className="progress-track">
                <span style={{ width: `${u.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (over && active.id !== over.id)
            onChange(
              arrayMove(
                media,
                media.findIndex((m) => m.id === active.id),
                media.findIndex((m) => m.id === over.id),
              ),
            );
        }}
      >
        <SortableContext items={media.map((m) => m.id)} strategy={rectSortingStrategy}>
          <div className="upload-grid">
            {media.map((m) => (
              <UploadItem
                key={m.id}
                item={m}
                onRemove={(id) => {
                  onChange(media.filter((m) => m.id !== id));
                  del(`/media/${id}`).catch(() => {});
                }}
                onCaption={(id, caption) =>
                  onChange(media.map((m) => (m.id === id ? { ...m, caption } : m)))
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {media.length > 1 && (
        <p className="field-hint">
          Drag the little handles to put your memories in order. Keyboard: focus a handle, press
          Space, then use arrow keys.
        </p>
      )}
    </div>
  );
}
