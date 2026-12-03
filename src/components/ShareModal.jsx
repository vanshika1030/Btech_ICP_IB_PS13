import { useEffect, useState } from 'react';
import {
  Heart,
  Copy,
  Check,
  Download,
  ExternalLink,
  MessageCircle,
  Share2,
  Instagram,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal, Button } from './UI';
import { api, download } from '../lib/api';
import { useApp } from '../lib/context';

export default function ShareModal({ page, onClose, published = false }) {
  const { toast } = useApp();
  const [data, setData] = useState(page.qrCode ? page : null),
    [copied, setCopied] = useState(false),
    [error, setError] = useState('');
  useEffect(() => {
    if (!data)
      api(`/pages/${page.id}/share`)
        .then(setData)
        .catch((e) => setError(e.message));
  }, [page.id]);
  const url = data?.url || page.url;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast('Select the link below and copy it.', 'error');
    }
  }
  async function instagram() {
    try {
      if (navigator.share)
        await navigator.share({
          title: 'A little page, just for you',
          text: 'I made you a little something, with a lot of love.',
          url,
        });
      else {
        await copy();
        toast('Link copied. Paste it into your Instagram message or story link sticker.');
      }
    } catch (e) {
      if (e.name !== 'AbortError') toast('Copy your link and share it in Instagram.', 'error');
    }
  }
  return (
    <Modal title="Share a little love" onClose={onClose} className="share-modal">
      <div className="share-flower">✳</div>
      <span className="eyebrow">
        {published ? 'A LITTLE MAGIC, MADE BY YOU' : 'GOOD THINGS ARE MEANT TO BE SHARED'}
      </span>
      <h2>{published ? 'Their day just got lovelier.' : 'Send a little love.'}</h2>
      <p>
        {page.status === 'SCHEDULED'
          ? 'Your surprise is ready. It will open at the reveal time you chose.'
          : 'A little corner of the internet, just for them.'}
      </p>
      {error ? (
        <p className="form-error">{error}</p>
      ) : (
        <>
          <div className="share-link">
            <input
              readOnly
              value={url || ''}
              aria-label="Shareable page link"
              onFocus={(e) => e.target.select()}
            />
            <button className="icon-btn" onClick={copy} title="Copy link" aria-label="Copy link">
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <div className="qr-layout">
            <div className="qr-paper">
              {data?.qrCode ? (
                <img src={data.qrCode} alt="QR code for this greeting" />
              ) : (
                <div className="skeleton qr-skeleton" />
              )}
              <span>a little scan, a lovely surprise ♡</span>
            </div>
            <div>
              <h3>Love, in a little square.</h3>
              <p>
                Print it on a card.
                <br />
                Slip it into a gift.
                <br />
                Let the surprise begin.
              </p>
              <Button
                variant="secondary"
                disabled={!data?.qrCode}
                onClick={() => download(data.qrCode, `${page.slug || 'dearly'}-qr.png`)}
              >
                <Download size={15} />
                Save QR code
              </Button>
            </div>
          </div>
          <div className="share-buttons">
            <a
              className="btn btn-whatsapp"
              href={`https://wa.me/?text=${encodeURIComponent(`I made you a little something, with a lot of love. ${url}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} />
              WhatsApp
            </a>
            <Button variant="secondary" onClick={instagram}>
              <Instagram size={17} />
              Instagram
            </Button>
            <Link className="btn btn-secondary" to={`/w/${page.slug}`} target="_blank">
              <ExternalLink size={16} />
              Open page
            </Link>
          </div>
          <small className="share-local-note">
            While running locally, links open on this computer. To share across devices, a reachable
            host URL is needed.
          </small>
        </>
      )}
    </Modal>
  );
}
