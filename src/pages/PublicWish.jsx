import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Flower2, LockKeyhole, Eye, X, Heart, Plus, RefreshCw } from 'lucide-react';
import { api, post } from '../lib/api';
import { demoPage } from '../lib/demo';
import { locales } from '../lib/locales';
import { Brand, Loading, Button, Field } from '../components/UI';
import WishRenderer from '../wish/WishRenderer';

function LockScreen({ page, slug, onUnlock }) {
  const t = locales.ENGLISH;
  const [now, setNow] = useState(Date.now()),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const target = page.revealAt ? new Date(page.revealAt).getTime() : 0;
  const remaining = Math.max(0, target - now);
  const timed = remaining > 0;
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (target && remaining === 0 && !page.passwordRequired) onUnlock();
  }, [remaining === 0]);
  const units = [
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
    Math.floor(remaining / 1000) % 60,
  ];
  async function unlock(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await post(`/public/pages/${slug}/unlock`, { password });
      await onUnlock();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="lock-page">
      <Brand />
      <div className="lock-stars">
        ✧<span>✳</span>✧
      </div>
      <div className="lock-content">
        <span className="eyebrow">A LITTLE SECRET, A LOT OF LOVE</span>
        <h1>
          {timed ? (
            <>
              Good things are
              <br />
              <em>worth the wait.</em>
            </>
          ) : (
            <>
              A secret
              <br />
              <em>between us.</em>
            </>
          )}
        </h1>
        <p>
          {timed
            ? `Something special is on its way for ${page.recipient.name}.`
            : `${page.recipient.name}, someone made you a little something.`}
        </p>
        {timed ? (
          <>
            <div className="countdown" aria-label="Time until the surprise opens">
              {units.map((n, i) => (
                <div key={i}>
                  <strong key={n}>{String(n).padStart(2, '0')}</strong>
                  <span>{['DAYS', 'HOURS', 'MINUTES', 'SECONDS'][i]}</span>
                </div>
              ))}
            </div>
            <span className="countdown-note">a little anticipation is part of the magic ♡</span>
          </>
        ) : (
          <form onSubmit={unlock}>
            <Field label="The little password" error={error}>
              <input
                type="password"
                autoComplete="off"
                maxLength={100}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="The one your person shared"
                required
              />
            </Field>
            <Button loading={busy} className="full-width">
              Open my surprise <LockKeyhole size={16} />
            </Button>
          </form>
        )}
      </div>
      <span className="lock-footer">A little page. A lot of love.</span>
    </div>
  );
}
export default function PublicWish({ preview = false }) {
  const { slug, templateId } = useParams();
  const [page, setPage] = useState(preview ? demoPage(templateId) : null),
    [loading, setLoading] = useState(!preview),
    [error, setError] = useState('');
  async function load() {
    try {
      const data = await api(`/public/pages/${slug}`);
      setPage(data);
      setError('');
      if (!data.locked) {
        document.title = `${data.recipient.name}, this is for you — Dearly`;
        post(`/public/pages/${slug}/view`).catch(() => {});
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (preview) {
      setPage(demoPage(templateId));
      document.title = 'A little preview — Dearly';
    } else load();
    window.scrollTo(0, 0);
    return () => {
      document.title = 'Dearly — A little page. A lot of love.';
    };
  }, [slug, templateId, preview]);
  if (loading) return <Loading />;
  if (error)
    return (
      <div className="not-found">
        <Brand />
        <div className="not-found-flower">✳</div>
        <span className="eyebrow">EVERY LITTLE STORY HAS ITS PLACE</span>
        <h1>
          This little page
          <br />
          <em>isn’t here right now.</em>
        </h1>
        <p>{error}</p>
        <Link className="btn btn-primary" to="/create">
          Create your own surprise <Heart size={17} />
        </Link>
        <button className="text-link" onClick={load}>
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  if (page.locked) return <LockScreen page={page} slug={slug} onUnlock={load} />;
  return (
    <>
      {preview && (
        <div className="preview-banner">
          <Link to="/templates">
            <X size={16} />
            <span>Back to collection</span>
          </Link>
          <span>
            <Eye size={14} />A little example · your words will make it yours
          </span>
          <Link to={`/create?template=${templateId}`}>
            Make this yours <Plus size={15} />
          </Link>
        </div>
      )}
      <WishRenderer key={slug || templateId} page={page} preview={preview} />
    </>
  );
}
