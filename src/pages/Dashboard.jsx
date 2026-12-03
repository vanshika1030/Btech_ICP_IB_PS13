import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  ExternalLink,
  Pencil,
  Copy,
  Share2,
  Trash2,
  Eye,
  Heart,
  CalendarDays,
  BarChart3,
  Archive,
  Flower2,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useApp } from '../lib/context';
import { api, post, del, dateLabel, occasionLabel, templateInfo, assetUrl } from '../lib/api';
import { Button, EmptyState, ErrorState, Modal, Status } from '../components/UI';
import { ThemeArt } from '../components/ThemeCard';
import ShareModal from '../components/ShareModal';

function PageCard({ page, index, onShare, onDelete, onAction }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, [menu]);
  return (
    <motion.article
      className="page-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
    >
      <Link
        className="page-card-art"
        to={
          page.slug && ['PUBLISHED', 'SCHEDULED'].includes(page.status)
            ? `/w/${page.slug}`
            : `/pages/${page.id}/edit`
        }
      >
        <ThemeArt
          id={page.theme.templateId}
          name={page.recipient?.name?.split(' ')[0] || 'Someone lovely'}
          photos={page.media.filter((m) => m.type === 'image')}
          mini
        />
        <span className="page-card-preview">
          <Eye size={16} />
          Take a little look
        </span>
      </Link>
      <div className="page-card-body">
        <div className="page-card-title">
          <h3>{page.recipient?.name || 'A little work in progress'}</h3>
          <div className="card-menu-wrap">
            <button
              className="icon-btn"
              aria-label={`Actions for ${page.recipient?.name || 'draft'}`}
              onClick={(e) => {
                e.stopPropagation();
                setMenu(!menu);
              }}
              aria-expanded={menu}
            >
              <MoreHorizontal size={20} />
            </button>
            {menu && (
              <div className="dropdown-menu" role="menu">
                <Link to={`/pages/${page.id}/edit`}>
                  <Pencil size={15} />
                  Edit page
                </Link>
                <button onClick={() => onAction('duplicate', page)}>
                  <Copy size={15} />
                  Make a copy
                </button>
                <Link to={`/pages/${page.id}/insights`}>
                  <BarChart3 size={15} />
                  View insights
                </Link>
                {page.slug && (
                  <button onClick={() => onAction('unpublish', page)}>
                    <Archive size={15} />
                    Unpublish
                  </button>
                )}
                <button className="danger" onClick={() => onDelete(page)}>
                  <Trash2 size={15} />
                  Delete page
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="page-card-sub">
          <span>{occasionLabel(page.occasion)}</span>
          <span>·</span>
          <span>{templateInfo[page.theme.templateId]?.name}</span>
        </div>
        <div className="page-card-meta">
          <Status value={page.status} />
          <span>
            <Eye size={13} />
            {page.stats?.views || 0}
          </span>
          <span>
            <Heart size={13} />
            {page.stats?.wishes || 0}
          </span>
        </div>
        <div className="page-card-footer">
          <span>{dateLabel(page.createdAt)}</span>
          <div>
            <Link
              className="icon-btn"
              to={`/pages/${page.id}/edit`}
              title="Edit page"
              aria-label={`Edit ${page.recipient?.name || 'draft'}`}
            >
              <Pencil size={15} />
            </Link>
            {page.slug && ['PUBLISHED', 'SCHEDULED'].includes(page.status) && (
              <button className="card-share" onClick={() => onShare(page)}>
                <Share2 size={14} />
                Share
              </button>
            )}
            {!page.slug && (
              <Link className="card-share" to={`/pages/${page.id}/edit`}>
                Keep creating
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
export default function Dashboard() {
  const { user, toast } = useApp();
  const [pages, setPages] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [search, setSearch] = useState(''),
    [filter, setFilter] = useState('ALL'),
    [sort, setSort] = useState('-createdAt'),
    [share, setShare] = useState(null),
    [deleting, setDeleting] = useState(null),
    [busy, setBusy] = useState(false),
    [pageNum, setPageNum] = useState(1),
    [totalPages, setTotalPages] = useState(1),
    [total, setTotal] = useState(0);
  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api(
        `/pages/mine?limit=12&page=${pageNum}&sort=${sort}&search=${encodeURIComponent(search)}${filter === 'ALL' ? '' : `&status=${filter}`}`,
      );
      setPages(data.items);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const timeout = setTimeout(load, 180);
    return () => clearTimeout(timeout);
  }, [search, filter, sort, pageNum]);
  async function action(action, page) {
    try {
      await post(`/pages/${page.id}/${action}`);
      toast(
        action === 'duplicate'
          ? 'A fresh little copy is waiting for you.'
          : 'Your page is now unpublished.',
      );
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  }
  async function remove() {
    setBusy(true);
    try {
      await del(`/pages/${deleting.id}`);
      setDeleting(null);
      toast('Page deleted. Here’s to the next lovely thing.');
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">A GOOD DAY TO MAKE SOMEONE’S DAY</span>
          <h1>
            Your little <em>corner of joy.</em>
          </h1>
          <p>Hey {user.name.split(' ')[0]}, let’s make a little something they’ll keep forever.</p>
        </div>
        <Link className="btn btn-primary" to="/create">
          <Plus size={18} />
          Create a page
        </Link>
      </div>
      <section className="dashboard-banner">
        <div>
          <span className="eyebrow">BIG FEELINGS. SMALL GESTURES.</span>
          <h2>
            Some people make life
            <br />
            <em>a little more beautiful.</em>
          </h2>
          <p>Give them a page that says it all.</p>
          <Link className="banner-link" to="/create">
            Make something personal <Plus size={15} />
          </Link>
        </div>
        <div className="banner-art">
          <span className="banner-flower">✳</span>
          <div className="banner-photo bp-one">
            <img src="/demo/photo-1.webp" alt="Friends sharing a moment" />
            <span>the best kind of together</span>
          </div>
          <div className="banner-photo bp-two">
            <img src="/demo/photo-3.webp" alt="A happy sunlit memory" />
            <span>more of these, always ♡</span>
          </div>
          <span className="banner-heart">♡</span>
          <span className="banner-script">for your favourite human</span>
        </div>
      </section>
      <div className="pages-section-heading">
        <div>
          <h2>
            Made with love <span>{total}</span>
          </h2>
          <p>Your stories, surprises, and little works in progress.</p>
        </div>
        <Link to="/templates" className="text-link">
          Find a little inspiration <Sparkles size={15} />
        </Link>
      </div>
      <div className="page-controls">
        <div className="filter-tabs" aria-label="Filter pages">
          {[
            ['ALL', 'All pages'],
            ['PUBLISHED', 'Live'],
            ['DRAFT', 'Drafts'],
            ['SCHEDULED', 'Scheduled'],
            ['UNPUBLISHED', 'Unpublished'],
          ].map(([v, l]) => (
            <button
              key={v}
              className={filter === v ? 'active' : ''}
              onClick={() => {
                setFilter(v);
                setPageNum(1);
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="search-sort">
          <div className="search-input">
            <Search size={16} />
            <input
              aria-label="Search your pages"
              placeholder="Find a little page…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPageNum(1);
              }}
            />
          </div>
          <select
            className="sort-select"
            aria-label="Sort pages"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="-createdAt">Newest first</option>
            <option value="createdAt">Oldest first</option>
            <option value="-stats.views">Most viewed</option>
          </select>
        </div>
      </div>
      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <div className="page-grid">
          {[1, 2, 3].map((i) => (
            <div className="page-skeleton" key={i}>
              <div className="skeleton" />
              <span className="skeleton" />
              <span className="skeleton" />
            </div>
          ))}
        </div>
      ) : pages.length ? (
        <>
          <div className="page-grid">
            {pages.map((p, i) => (
              <PageCard
                key={p.id}
                page={p}
                index={i}
                onShare={setShare}
                onDelete={setDeleting}
                onAction={action}
              />
            ))}
            <Link className="new-page-card" to="/create">
              <span>
                <Plus size={27} />
              </span>
              <h3>
                A little space for
                <br />
                your next big feeling.
              </h3>
              <p>Create a new page</p>
              <Flower2 size={45} strokeWidth={0.8} />
            </Link>
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <Button
                variant="secondary"
                disabled={pageNum === 1}
                onClick={() => setPageNum((n) => n - 1)}
              >
                Previous
              </Button>
              <span>
                Page {pageNum} of {totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={pageNum === totalPages}
                onClick={() => setPageNum((n) => n + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title={search || filter !== 'ALL' ? 'No little pages found.' : undefined}
          message={
            search || filter !== 'ALL' ? 'Try another name or a different filter.' : undefined
          }
        />
      )}
      <div className="dashboard-bottom-note">
        <Flower2 size={18} />
        <span>
          It doesn’t need to be perfect. It just needs to be <em>from you.</em>
        </span>
        <Heart size={17} />
      </div>
      {share && <ShareModal page={share} onClose={() => setShare(null)} />}
      {deleting && (
        <Modal title="Delete page" onClose={() => setDeleting(null)}>
          <div className="delete-icon">
            <Trash2 size={26} />
          </div>
          <h2>Let this little page go?</h2>
          <p>
            “{deleting.recipient?.name || 'Your draft'}” and its wishes will be permanently deleted.
            This can’t be undone.
          </p>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button variant="danger" loading={busy} onClick={remove}>
              Delete page
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
