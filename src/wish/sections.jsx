import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Heart,
  Plus,
  X,
  Send,
  Download,
  ChevronLeft,
  ChevronRight,
  Gift,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
  MessageCircle,
} from 'lucide-react';
import { api, post, assetUrl, download } from '../lib/api';
import { Modal } from '../components/UI';
import { useApp } from '../lib/context';

export function Reveal({ children, inline, className = '', delay = 0 }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={inline || reduced ? false : { opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
export function WishLabel({ children }) {
  return (
    <div className="wish-label">
      <span />
      {children}
      <span />
    </div>
  );
}
export function Decorations({ page }) {
  const romantic = ['ANNIVERSARY', 'WEDDING'].includes(page.occasion);
  const birthday = page.occasion === 'BIRTHDAY';
  return (
    <div
      className={`occasion-decorations ${romantic ? 'romantic' : birthday ? 'birthday' : 'sparkles'}`}
      aria-hidden="true"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          style={{
            '--i': i,
            left: `${7 + i * 12}%`,
            top: `${13 + ((i * 23) % 67)}%`,
            animationDelay: `${-i * 1.3}s`,
          }}
        >
          {romantic ? '♡' : birthday ? (i % 3 === 0 ? '✳' : '✦') : '✧'}
        </span>
      ))}
    </div>
  );
}
function Typewriter({ text, inline }) {
  const ref = useRef(),
    visible = useInView(ref, { once: true, amount: 0.25 }),
    reduced = useReducedMotion();
  const [count, setCount] = useState(inline || reduced ? text.length : 0);
  useEffect(() => {
    if (inline || reduced) {
      setCount(text.length);
      return;
    }
    if (!visible) return;
    setCount(0);
    const timer = setInterval(
      () =>
        setCount((c) => {
          if (c >= text.length) clearInterval(timer);
          return Math.min(c + 4, text.length);
        }),
      22,
    );
    return () => clearInterval(timer);
  }, [text, inline, visible, reduced]);
  return (
    <p className="typewritten" ref={ref}>
      <span aria-hidden="true" className="typewriter-spacer">
        {text}
      </span>
      <span className="typewriter-visible" aria-label={text}>
        {text.slice(0, count)}
        {count < text.length && <i className="typewriter-caret" />}
      </span>
    </p>
  );
}
export function Message({ page, t, inline }) {
  return (
    <section className="wish-message wish-section" id="the-words">
      <Reveal inline={inline}>
        <WishLabel>{t.messageLabel}</WishLabel>
        <h2>{t.messageTitle}</h2>
        <div className="message-paper">
          <span className="message-quote">“</span>
          {page.messages.filter(Boolean).map((m, i) => (
            <Typewriter key={i} text={m} inline={inline} />
          ))}
          <div className="message-signature">
            <span>{t.from}</span>
            <strong>{page.from || '♥'}</strong>
          </div>
          <span className="message-paper-heart">♡</span>
        </div>
      </Reveal>
    </section>
  );
}
export function Timeline({ page, t, inline }) {
  if (!page.memories?.length) return null;
  return (
    <section className="wish-timeline wish-section">
      <Reveal inline={inline}>
        <WishLabel>{t.memoriesLabel}</WishLabel>
        <h2>{t.memoriesTitle}</h2>
      </Reveal>
      <div className="timeline-track">
        {page.memories.map((memory, i) => {
          const photo = page.media.find((m) => m.id === memory.mediaId && m.type === 'image');
          return (
            <Reveal key={i} inline={inline} className="timeline-entry">
              <span className="timeline-dot" />
              <div>
                {memory.date && (
                  <span className="timeline-date">
                    {new Date(memory.date).toLocaleDateString(
                      page.language === 'HINDI' ? 'hi-IN' : 'en-IN',
                      { day: 'numeric', month: 'long', year: 'numeric' },
                    )}
                  </span>
                )}
                <h3>{memory.title}</h3>
                <p>{memory.description}</p>
              </div>
              {photo && (
                <img
                  src={assetUrl(photo, 650)}
                  alt={memory.title}
                  loading="lazy"
                  width={photo.w}
                  height={photo.h}
                />
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
export function Gallery({ page, t, inline }) {
  const images = page.media.filter((m) => m.type === 'image'),
    [active, setActive] = useState(null);
  useEffect(() => {
    if (active === null) return;
    const handler = (e) => {
      if (e.key === 'ArrowRight') setActive((a) => (a + 1) % images.length);
      if (e.key === 'ArrowLeft') setActive((a) => (a - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [active, images.length]);
  async function save() {
    try {
      const response = await fetch(assetUrl(images[active], 2200));
      const url = URL.createObjectURL(await response.blob());
      download(url, `a-little-memory-${active + 1}.webp`);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      window.open(images[active].url, '_blank', 'noopener');
    }
  }
  if (!images.length)
    return (
      <section className="wish-gallery wish-section">
        <WishLabel>{t.galleryLabel}</WishLabel>
        <h2>{t.galleryTitle}</h2>
        <div className="gallery-placeholder">
          <Heart size={50} strokeWidth={1} />
          <p>
            {page.language === 'HINDI'
              ? 'आपकी प्यारी तस्वीरें यहाँ आएँगी।'
              : 'Your little memories will live right here.'}
          </p>
        </div>
      </section>
    );
  return (
    <section className="wish-gallery wish-section" id="the-memories">
      <Reveal inline={inline}>
        <WishLabel>{t.galleryLabel}</WishLabel>
        <h2>{t.galleryTitle}</h2>
      </Reveal>
      <div className={`wish-photo-grid ${images.length === 1 ? 'single-photo' : ''}`}>
        {images.map((photo, i) => (
          <Reveal
            key={photo.id}
            inline={inline}
            className={`wish-photo photo-${i % 4}`}
            delay={(i % 3) * 0.07}
          >
            <button
              onClick={() => setActive(i)}
              aria-label={`${page.language === 'HINDI' ? 'तस्वीर खोलें' : 'Open photo'} ${i + 1}`}
            >
              <img
                src={assetUrl(photo, inline ? 500 : 1000)}
                alt={photo.caption || `${page.recipient.name}, memory ${i + 1}`}
                loading="lazy"
                width={photo.w}
                height={photo.h}
              />
              <span className="photo-enlarge">
                <Plus size={22} />
              </span>
            </button>
            {photo.caption && <p>{photo.caption}</p>}
          </Reveal>
        ))}
      </div>
      {active !== null && (
        <Modal title="A closer little look" onClose={() => setActive(null)} className="lightbox">
          <img
            src={assetUrl(images[active], 2200)}
            alt={images[active].caption || 'A favourite memory'}
          />
          <p>{images[active].caption}</p>
          <div className="lightbox-controls">
            <button
              className="icon-btn"
              onClick={() => setActive((active - 1 + images.length) % images.length)}
              aria-label="Previous photo"
            >
              <ChevronLeft />
            </button>
            <span>
              {active + 1} / {images.length}
            </span>
            <button
              className="icon-btn"
              onClick={() => setActive((active + 1) % images.length)}
              aria-label="Next photo"
            >
              <ChevronRight />
            </button>
            {page.settings?.allowDownload && (
              <button className="icon-btn" onClick={save} aria-label="Download photo">
                <Download size={18} />
              </button>
            )}
          </div>
        </Modal>
      )}
    </section>
  );
}
function WishVideo({ media }) {
  const ref = useRef(),
    inView = useInView(ref, { amount: 0.45 }),
    [muted, setMuted] = useState(true);
  useEffect(() => {
    if (inView) ref.current?.play().catch(() => {});
    else ref.current?.pause();
  }, [inView]);
  return (
    <div className="wish-video-frame">
      <video ref={ref} src={media.url} controls playsInline muted={muted} preload="none" loop />
      <button
        className="video-sound-btn"
        onClick={() => setMuted(!muted)}
        aria-label={muted ? 'Unmute video' : 'Mute video'}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
      {media.caption && <p>{media.caption}</p>}
    </div>
  );
}
export function Videos({ page, t, inline }) {
  const videos = page.media.filter((m) => m.type === 'video');
  if (!videos.length) return null;
  return (
    <section className="wish-videos wish-section">
      <Reveal inline={inline}>
        <WishLabel>{t.videoLabel}</WishLabel>
        <h2>{t.videoTitle}</h2>
        {videos.map((m) => (
          <WishVideo key={m.id} media={m} />
        ))}
      </Reveal>
    </section>
  );
}
export function Wishes({ page, t, inline, preview }) {
  const [wishes, setWishes] = useState([]),
    [form, setForm] = useState({ name: '', message: '', emoji: '♥' }),
    [writing, setWriting] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [success, setSuccess] = useState(''),
    [loadError, setLoadError] = useState(false),
    [total, setTotal] = useState(0),
    [pageNum, setPageNum] = useState(1);
  const enabled = page.settings?.wishesWall;
  useEffect(() => {
    if (!enabled || preview || !page.slug) return;
    let cancelled = false;
    api(`/public/pages/${page.slug}/wishes?page=${pageNum}&limit=6`)
      .then((data) => {
        if (!cancelled) {
          setWishes(data.items);
          setTotal(data.total);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, page.slug, pageNum, preview]);
  async function submit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.name.trim() || !form.message.trim())
      return setError(
        page.language === 'HINDI'
          ? 'कृपया अपना नाम और शुभकामना लिखें।'
          : 'Add your name and a little wish.',
      );
    setBusy(true);
    try {
      const data = preview
        ? { ...form, _id: crypto.randomUUID() }
        : await post(`/public/pages/${page.slug}/wishes`, form);
      setWishes((w) => [data, ...w].slice(0, 6));
      setTotal((n) => n + 1);
      setForm({ name: '', message: '', emoji: '♥' });
      setWriting(false);
      setSuccess(t.savedWish);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!enabled) return null;
  return (
    <section className="wish-wall wish-section">
      <Reveal inline={inline}>
        <WishLabel>{t.wishesLabel}</WishLabel>
        <h2>{t.wishesTitle}</h2>
        <div className="wishes-grid">
          {wishes.map((w, i) => (
            <article
              key={w._id || i}
              className="wish-note"
              style={{ '--note-rotate': `${i % 2 ? 2 : -2}deg` }}
            >
              <span className="wish-note-emoji">{w.emoji}</span>
              <p>{w.message}</p>
              <strong>— {w.name}</strong>
            </article>
          ))}
        </div>
        {!wishes.length && (
          <p className="no-wishes">
            {loadError
              ? page.language === 'HINDI'
                ? 'शुभकामनाएँ अभी लोड नहीं हो सकीं।'
                : 'The wishes couldn’t load just now. Try refreshing.'
              : t.noWishes}
          </p>
        )}
        {total > 6 && (
          <div className="wish-pagination">
            <button disabled={pageNum === 1} onClick={() => setPageNum((n) => n - 1)}>
              <ChevronLeft size={18} />
            </button>
            <span>
              {pageNum} / {Math.ceil(total / 6)}
            </span>
            <button
              disabled={pageNum >= Math.ceil(total / 6)}
              onClick={() => setPageNum((n) => n + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
        {success && (
          <p className="wish-success" role="status">
            {success}
          </p>
        )}
        {!writing ? (
          <button className="wish-button" onClick={() => setWriting(true)}>
            {t.wishButton}
            <Heart size={17} />
          </button>
        ) : (
          <form className="wish-form" onSubmit={submit}>
            <div className="wish-form-head">
              <h3>{t.wishButton}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setWriting(false)}
                aria-label="Close wish form"
              >
                <X size={18} />
              </button>
            </div>
            <label>
              {t.name}
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                maxLength={40}
                required
              />
            </label>
            <label>
              {t.wish}
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                maxLength={280}
                required
              />
            </label>
            <div className="wish-form-bottom">
              <div className="emoji-options">
                {['♥', '🎉', '✨', '🎂', '🌷', '🥂'].map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() => setForm({ ...form, emoji })}
                    className={form.emoji === emoji ? 'selected' : ''}
                    aria-label={`Emoji ${emoji}`}
                    aria-pressed={form.emoji === emoji}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <span>{form.message.length}/280</span>
            </div>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <button className="wish-button" disabled={busy}>
              {busy ? '…' : t.send}
              <Send size={16} />
            </button>
          </form>
        )}
      </Reveal>
    </section>
  );
}
export function Finale({ page, t, inline }) {
  const [opened, setOpened] = useState(false),
    reduced = useReducedMotion();
  const { toast } = useApp();
  function celebrate() {
    setOpened(true);
    if (!reduced && !inline)
      import('canvas-confetti').then(({ default: confetti }) => {
        confetti({
          particleCount: 160,
          spread: 110,
          origin: { y: 0.65 },
          colors: ['#e56b8b', '#d4af37', '#c1d7bf', '#f5e8cd', '#bda8e2'],
        });
        setTimeout(
          () => confetti({ particleCount: 70, angle: 70, spread: 65, origin: { x: 0.05 } }),
          250,
        );
      });
  }
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        toast(page.language === 'HINDI' ? 'लिंक कॉपी हो गया।' : 'A little link, copied with love.');
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast('Copy the page address to share it.', 'error');
    }
  }
  return (
    <section className="wish-finale wish-section">
      <Reveal inline={inline}>
        <WishLabel>{t.finaleLabel}</WishLabel>
        <span className="finale-ornament">
          {page.theme.templateId === 'neon-night' ? '✷' : '♡'}
        </span>
        <h2>{t.finaleTitle}</h2>
        <p className="finale-name">{page.recipient.nickname || page.recipient.name}</p>
        <div className={`gift-scene ${opened ? 'opened' : ''}`}>
          <button className="gift-box" onClick={celebrate} aria-label={t.openGift}>
            <span className="gift-lid">
              <i />
              <i />
            </span>
            <span className="gift-body">
              <i />
            </span>
            <span className="gift-heart">♡</span>
          </button>
          <p>{opened ? t.giftMessage : t.gift}</p>
        </div>
        <button className="wish-button" onClick={celebrate}>
          {t.celebrate}
          <SparkleIcon />
        </button>
        <div className="finale-links">
          <button
            onClick={() => {
              setOpened(false);
              (inline ? document.querySelector('.phone-screen') : window)?.scrollTo({
                top: 0,
                behavior: reduced ? 'instant' : 'smooth',
              });
            }}
          >
            <RotateCcw size={14} />
            {t.replay}
          </button>
          <button onClick={share}>
            <Share2 size={14} />
            {t.share}
          </button>
        </div>
      </Reveal>
    </section>
  );
}
function SparkleIcon() {
  return <span aria-hidden="true">✧</span>;
}
