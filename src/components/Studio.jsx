import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Palette,
  Plus,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Heart,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { Brand } from './UI';
import { useApp } from '../lib/context';

export default function Studio() {
  const { user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const creating = location.pathname.includes('create') || location.pathname.includes('/edit');
  return (
    <div className="studio-layout">
      {open && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <Brand to="/dashboard" />
          <button
            className="icon-btn mobile-only"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">YOUR LITTLE CREATIVE SPACE</div>
        <nav className="side-nav" aria-label="Studio navigation">
          <NavLink to="/dashboard" onClick={() => setOpen(false)}>
            <LayoutGrid size={19} />
            My pages
          </NavLink>
          <NavLink to="/templates" onClick={() => setOpen(false)}>
            <Palette size={19} />
            Template collection<span className="nav-badge">3</span>
          </NavLink>
          <NavLink to="/create" onClick={() => setOpen(false)}>
            <Plus size={19} />
            Create a page
          </NavLink>
          {user.role === 'ADMIN' && (
            <NavLink to="/admin" onClick={() => setOpen(false)}>
              <ShieldCheck size={19} />
              Admin studio
            </NavLink>
          )}
        </nav>
        <div className="sidebar-note">
          <div className="note-doodle">a little reminder</div>
          <Heart size={26} strokeWidth={1.3} />
          <p>
            You don’t need an occasion
            <br />
            to make someone feel special.
          </p>
          <Link to="/create">Make a just-because page</Link>
        </div>
        <div className="sidebar-bottom">
          <span className="avatar">{user.name.charAt(0)}</span>
          <span className="user-meta">
            <strong>{user.name}</strong>
            <small>{user.role === 'ADMIN' ? 'Administrator' : 'Your personal studio'}</small>
          </span>
          <button
            className="icon-btn"
            title="Sign out"
            aria-label="Sign out"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <div className="studio-main">
        <header className="studio-topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-only"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>
            <span>My studio</span>
            <span className="breadcrumb-slash">/</span>
            <strong>
              {creating
                ? 'The making of something lovely'
                : location.pathname.includes('admin')
                  ? 'Admin'
                  : location.pathname.includes('insights')
                    ? 'Page insights'
                    : 'My pages'}
            </strong>
          </div>
          <Link className="topbar-inspiration" to="/templates">
            <Sparkles size={16} />A little inspiration
          </Link>
        </header>
        <main className={`studio-content ${creating ? 'wizard-content' : ''}`}>
          <Outlet />
        </main>
        <footer className="studio-footer">
          <span>A little page. A lot of love.</span>
          <span>
            Made for the moments that matter <Heart size={12} />
          </span>
        </footer>
      </div>
    </div>
  );
}
