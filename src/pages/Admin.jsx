import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Files,
  Heart,
  Eye,
  Search,
  ShieldCheck,
  ExternalLink,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { api, patch, del, dateLabel, templateInfo } from '../lib/api';
import { useApp } from '../lib/context';
import { Button, Loading, ErrorState, Status, Toggle, Modal } from '../components/UI';

export default function Admin() {
  const { toast } = useApp();
  const [stats, setStats] = useState(null),
    [tab, setTab] = useState('pages'),
    [items, setItems] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [search, setSearch] = useState(''),
    [pageNum, setPageNum] = useState(1),
    [totalPages, setTotalPages] = useState(1),
    [confirm, setConfirm] = useState(null),
    [busy, setBusy] = useState(false);
  async function load() {
    setLoading(true);
    setError('');
    try {
      const [s, data] = await Promise.all([
        api('/admin/stats'),
        api(`/admin/${tab}?limit=12&page=${pageNum}&search=${encodeURIComponent(search)}`),
      ]);
      setStats(s);
      setItems(tab === 'templates' ? data : data.items);
      setTotalPages(data.totalPages || 1);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const timeout = setTimeout(load, 180);
    return () => clearTimeout(timeout);
  }, [tab, search, pageNum]);
  async function action() {
    setBusy(true);
    try {
      if (confirm.method === 'DELETE') await del(confirm.path);
      else await patch(confirm.path, confirm.body);
      toast('The studio has been updated.');
      setConfirm(null);
      await load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }
  function change(path, body, title, description, method) {
    setConfirm({ path, body, title, description, method });
  }
  return (
    <>
      <div className="admin-heading">
        <div>
          <span className="eyebrow">CARE FOR THE LITTLE CORNERS</span>
          <h1>The admin studio.</h1>
          <p>Keep the stories lovely, the wishes kind, and the community cared for.</p>
        </div>
        <ShieldCheck size={32} color="#b99e7c" strokeWidth={1.2} />
      </div>
      {stats && (
        <div className="stats-grid admin-stat-grid">
          {[
            [Users, 'PEOPLE', stats.users],
            [Files, 'LITTLE PAGES', stats.pages],
            [Eye, 'TOTAL VISITS', stats.views],
            [Heart, 'KIND WISHES', stats.wishes],
          ].map(([Icon, label, number]) => (
            <div className="stat-card" key={label}>
              <Icon />
              <span>{label}</span>
              <strong>{number.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      )}
      <nav className="admin-tabs" aria-label="Admin sections">
        {[
          ['pages', 'All pages'],
          ['users', 'People'],
          ['wishes', 'Wishes & moderation'],
          ['templates', 'The collection'],
        ].map(([value, label]) => (
          <button
            key={value}
            className={tab === value ? 'active' : ''}
            onClick={() => {
              setLoading(true);
              setItems([]);
              setTab(value);
              setSearch('');
              setPageNum(1);
            }}
          >
            {label}
          </button>
        ))}
      </nav>
      <section className="admin-panel">
        <div className="admin-toolbar">
          <h2>
            {
              {
                pages: 'Every little story.',
                users: 'The people behind the pages.',
                wishes: 'A little kindness goes a long way.',
                templates: 'Three worlds, thoughtfully kept.',
              }[tab]
            }
          </h2>
          {['pages', 'users'].includes(tab) && (
            <div className="search-input">
              <Search size={16} />
              <input
                placeholder={tab === 'pages' ? 'Find a page…' : 'Find a person…'}
                aria-label="Search admin records"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPageNum(1);
                }}
              />
            </div>
          )}
        </div>
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <Loading text="Opening the studio…" />
        ) : tab === 'templates' ? (
          items.map((t) => (
            <div className="admin-template-row" key={t.id}>
              <div>
                <h3>{t.name}</h3>
                <p>{t.description}</p>
              </div>
              <Toggle
                label={t.isActive ? 'Available' : 'Hidden'}
                checked={t.isActive}
                onChange={(isActive) =>
                  change(
                    `/admin/templates/${t.id}`,
                    { isActive },
                    isActive ? 'Bring this world back?' : 'Tuck this world away?',
                    'Existing pages keep their design. This changes which templates creators can choose for publishing.',
                  )
                }
              />
            </div>
          ))
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  {{
                    pages: ['Page / recipient', 'Template', 'Status', 'Visits', 'Care & actions'],
                    users: ['Person', 'Role', 'Joined', 'Status', 'Care & actions'],
                    wishes: ['From', 'Their little words', 'Page', 'Status', 'Care & actions'],
                  }[tab].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item) =>
                  tab === 'pages' ? (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.recipient.name || 'Untitled draft'}</strong>
                        <small>{dateLabel(item.createdAt)}</small>
                      </td>
                      <td>{templateInfo[item.theme.templateId]?.name}</td>
                      <td>
                        <Status value={item.status} />
                      </td>
                      <td>{item.stats.views}</td>
                      <td>
                        <div className="table-actions">
                          {item.slug && (
                            <Link
                              className="icon-btn"
                              to={`/w/${item.slug}`}
                              target="_blank"
                              aria-label="Open page"
                            >
                              <ExternalLink size={15} />
                            </Link>
                          )}
                          <Button
                            variant="secondary"
                            onClick={() =>
                              change(
                                `/admin/pages/${item.id}`,
                                { disabled: item.status !== 'DISABLED' },
                                item.status === 'DISABLED'
                                  ? 'Restore this page?'
                                  : 'Disable this page?',
                                item.status === 'DISABLED'
                                  ? 'The page will become available again according to its reveal settings.'
                                  : 'The public page will become unavailable until you restore it.',
                              )
                            }
                          >
                            {item.status === 'DISABLED' ? 'Restore' : 'Disable'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ) : tab === 'users' ? (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <small>{item.email}</small>
                      </td>
                      <td>{item.role === 'ADMIN' ? 'Admin' : 'Creator'}</td>
                      <td>{dateLabel(item.createdAt)}</td>
                      <td>
                        <Status value={item.isActive ? 'PUBLISHED' : 'DISABLED'} />
                      </td>
                      <td>
                        {item.role !== 'ADMIN' && (
                          <Button
                            variant="secondary"
                            onClick={() =>
                              change(
                                `/admin/users/${item.id}`,
                                { isActive: !item.isActive },
                                item.isActive ? 'Suspend this account?' : 'Restore this account?',
                                'This changes whether the creator can sign in and manage their pages. Their page publication status is managed separately.',
                              )
                            }
                          >
                            {item.isActive ? 'Suspend' : 'Restore'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    <tr key={item._id}>
                      <td>
                        <strong>
                          {item.emoji} {item.name}
                        </strong>
                        <small>{dateLabel(item.createdAt)}</small>
                      </td>
                      <td>{item.message}</td>
                      <td>{item.pageId?.recipient?.name || 'Removed page'}</td>
                      <td>{item.isHidden ? 'Hidden' : 'Visible'}</td>
                      <td>
                        <div className="table-actions">
                          <Button
                            variant="secondary"
                            onClick={() =>
                              change(
                                `/admin/wishes/${item._id}`,
                                { isHidden: !item.isHidden },
                                item.isHidden ? 'Restore this wish?' : 'Hide this wish?',
                                'Control whether this note appears on the public wishes wall.',
                              )
                            }
                          >
                            {item.isHidden ? 'Restore' : 'Hide'}
                          </Button>
                          {item.pageId && (
                            <button
                              className="icon-btn danger"
                              aria-label="Delete wish permanently"
                              onClick={() =>
                                change(
                                  `/pages/${item.pageId._id}/wishes/${item._id}`,
                                  {},
                                  'Remove this wish permanently?',
                                  'This note will be permanently deleted from the wishes wall.',
                                  'DELETE',
                                )
                              }
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
            {!items.length && (
              <div className="empty-state">
                <Heart size={32} />
                <h2>A quiet little corner.</h2>
                <p>No matching records here.</p>
              </div>
            )}
          </div>
        )}
        {!loading && totalPages > 1 && (
          <div className="pagination">
            <Button
              variant="secondary"
              disabled={pageNum === 1}
              onClick={() => setPageNum((p) => p - 1)}
            >
              Previous
            </Button>
            <span>
              {pageNum} of {totalPages}
            </span>
            <Button
              variant="secondary"
              disabled={pageNum >= totalPages}
              onClick={() => setPageNum((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>
      {confirm && (
        <Modal title={confirm.title} onClose={() => setConfirm(null)}>
          <h2>{confirm.title}</h2>
          <p>{confirm.description}</p>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button loading={busy} onClick={action}>
              Confirm change
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
