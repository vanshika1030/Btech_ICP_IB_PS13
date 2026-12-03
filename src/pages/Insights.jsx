import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Eye, Users, Heart, Share2, Trash2, ChevronLeft, ExternalLink } from 'lucide-react';
import { api, del, dateLabel, occasionLabel } from '../lib/api';
import { useApp } from '../lib/context';
import { Loading, ErrorState, Button, Status, Modal, EmptyState } from '../components/UI';
import ShareModal from '../components/ShareModal';

export default function Insights() {
  const { id } = useParams(),
    { toast } = useApp();
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [share, setShare] = useState(false),
    [deleting, setDeleting] = useState(null),
    [busy, setBusy] = useState(false);
  async function load() {
    try {
      setData(await api(`/pages/${id}/insights`));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, [id]);
  async function remove() {
    setBusy(true);
    try {
      await del(`/pages/${id}/wishes/${deleting._id}`);
      setDeleting(null);
      toast('The wish has been removed.');
      await load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Loading />;
  const { page, daily, wishes } = data,
    max = Math.max(1, ...daily.map((d) => d.views));
  return (
    <>
      <Link className="wizard-back" to="/dashboard">
        <ChevronLeft size={15} />
        Back to my pages
      </Link>
      <div className="insights-header">
        <div>
          <span className="eyebrow">A LITTLE LOOK AT THE LOVE</span>
          <h1>{page.recipient.name || 'A little work in progress'}</h1>
          <p>
            {occasionLabel(page.occasion)} · Created {dateLabel(page.createdAt)}{' '}
            <Status value={page.status} />
          </p>
        </div>
        {page.slug && (
          <Button variant="secondary" onClick={() => setShare(true)}>
            <Share2 size={15} />
            Share page
          </Button>
        )}
      </div>
      <div className="stats-grid">
        {[
          [Eye, 'LITTLE VISITS', page.stats.views, 'One visit per person, every 30 minutes'],
          [
            Users,
            'DIFFERENT PEOPLE',
            page.stats.uniqueViews,
            'Unique visitors to this little page',
          ],
          [Heart, 'WORDS OF LOVE', page.stats.wishes, 'Wishes left by their people'],
        ].map(([Icon, label, value, hint]) => (
          <div className="stat-card" key={label}>
            <Icon />
            <span>{label}</span>
            <strong>{value.toLocaleString()}</strong>
            <small>{hint}</small>
          </div>
        ))}
      </div>
      <section className="chart-panel">
        <h2>Love, over time.</h2>
        <p>Little visits over the last 14 days. Your own previews don’t count.</p>
        <div
          className="views-chart"
          role="img"
          aria-label={`Daily views: ${daily.map((d) => `${d.day}: ${d.views}`).join(', ')}`}
        >
          {daily.map((d) => (
            <div
              key={d.day}
              className="chart-bar"
              style={{ height: `${Math.max(2, (d.views / max) * 100)}%` }}
              title={`${d.day}: ${d.views} views`}
            >
              <span>{d.views} visits</span>
            </div>
          ))}
        </div>
        <div className="chart-labels">
          {daily
            .filter((_, i) => [0, 3, 6, 9, 13].includes(i))
            .map((d) => (
              <span key={d.day}>
                {new Date(d.day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </span>
            ))}
        </div>
      </section>
      <section className="wishes-panel">
        <h2>All the little wishes.</h2>
        <p>The most recent 100 notes from their favourite people. Keep this corner kind.</p>
        {wishes.length ? (
          <div className="wish-management-list">
            {wishes.map((w) => (
              <article className="wish-management-item" key={w._id}>
                <div>
                  <strong>
                    {w.emoji} {w.name}
                  </strong>
                  <p>{w.message}</p>
                  <small>
                    {dateLabel(w.createdAt)}
                    {w.isHidden ? ' · Hidden by admin' : ''}
                  </small>
                </div>
                <button
                  className="icon-btn"
                  aria-label={`Delete wish by ${w.name}`}
                  onClick={() => setDeleting(w)}
                >
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="A little room for love."
            message="When someone leaves a wish, you’ll find their words here."
            action={
              page.slug ? (
                <Button variant="secondary" onClick={() => setShare(true)}>
                  Share a little love
                </Button>
              ) : (
                <Link className="btn btn-secondary" to={`/pages/${page.id}/edit`}>
                  Finish your page
                </Link>
              )
            }
          />
        )}
      </section>
      {share && <ShareModal page={page} onClose={() => setShare(false)} />}
      {deleting && (
        <Modal title="Remove wish" onClose={() => setDeleting(null)}>
          <h2>Remove this little note?</h2>
          <p>The wish from {deleting.name} will be permanently removed.</p>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button variant="danger" loading={busy} onClick={remove}>
              Remove wish
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
