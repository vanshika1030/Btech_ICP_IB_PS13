import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, LoaderCircle, Flower2, Heart, Plus, RefreshCw } from 'lucide-react';

export function Brand({ light = false, to = '/' }) {
  return (
    <Link to={to} className={`brand ${light ? 'light' : ''}`} aria-label="Dearly home">
      <Flower2 strokeWidth={2.3} />
      <span>
        dearly<span className="brand-period">.</span>
      </span>
    </Link>
  );
}
export function Button({ children, variant = 'primary', loading, className = '', ...props }) {
  return (
    <button
      className={`btn btn-${variant} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <LoaderCircle size={17} className="spin" />}
      {children}
    </button>
  );
}
export function Field({ label, error, hint, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </label>
  );
}
export function Toggle({ label, description, checked, onChange, disabled }) {
  return (
    <label className={`toggle-row ${disabled ? 'muted' : ''}`}>
      <span>
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span className="toggle" aria-hidden="true" />
    </label>
  );
}
export function Modal({ title, children, onClose, className = '' }) {
  const ref = useRef();
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    function key(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const nodes = [
          ...ref.current.querySelectorAll('a,button,input,textarea,select,[tabindex="0"]'),
        ].filter((n) => !n.disabled);
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', key);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
      >
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close dialog">
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
}
export function Loading({ text = 'Gathering the good things…' }) {
  return (
    <div className="loading-state" role="status">
      <Flower2 className="slow-spin" size={34} />
      <p>{text}</p>
    </div>
  );
}
export function ErrorState({ message, onRetry }) {
  return (
    <div className="empty-state">
      <Heart size={36} />
      <h2>A small hiccup.</h2>
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw size={16} />
          Try again
        </Button>
      )}
    </div>
  );
}
export function EmptyState({
  title = 'Your next lovely thing starts here.',
  message = 'Make someone’s day with a page that feels like them.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-flower">
        <Flower2 size={48} />
      </div>
      <h2>{title}</h2>
      <p>{message}</p>
      {action || (
        <Link className="btn btn-primary" to="/create">
          <Plus size={18} />
          Create a page
        </Link>
      )}
    </div>
  );
}
export function Status({ value }) {
  const label =
    {
      PUBLISHED: 'Live',
      DRAFT: 'Draft',
      SCHEDULED: 'Scheduled',
      UNPUBLISHED: 'Unpublished',
      DISABLED: 'Disabled',
    }[value] || value;
  return <span className={`status status-${value?.toLowerCase()}`}>{label}</span>;
}
