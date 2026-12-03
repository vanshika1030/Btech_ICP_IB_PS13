import { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Heart, Flower2, Sparkles } from 'lucide-react';
import { Brand, Button, Field } from '../components/UI';
import { post } from '../lib/api';
import { useApp } from '../lib/context';

export default function Auth({ signup = false }) {
  const { user, setUser, toast } = useApp();
  const navigate = useNavigate(),
    location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' }),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [errors, setErrors] = useState({});
  if (user) return <Navigate to={location.state?.from || '/dashboard'} replace />;
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  async function submit(e, demo) {
    e?.preventDefault();
    setErrors({});
    const values = demo || form;
    const errs = {};
    if (signup && !demo && values.name.trim().length < 2)
      errs.name = 'What should we call you? At least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      errs.email = 'Enter a valid email address.';
    if (values.password.length < 8) errs.password = 'Use at least 8 characters.';
    if (Object.keys(errs).length) return setErrors(errs);
    setBusy(true);
    try {
      const u = await post(
        `/auth/${signup && !demo ? 'register' : 'login'}`,
        signup && !demo ? values : { email: values.email, password: values.password },
      );
      setUser(u);
      navigate(location.state?.from || '/dashboard');
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <div className="auth-form-side">
        <Brand />
        <div className="auth-form-inner">
          <span className="eyebrow">YOUR LITTLE CREATIVE SPACE</span>
          <h1>
            {signup ? (
              <>
                Start with
                <br />
                <em>a little love.</em>
              </>
            ) : (
              <>
                Lovely to
                <br />
                <em>have you here.</em>
              </>
            )}
          </h1>
          <p>
            {signup
              ? 'Make an account. Make a memory. Make someone’s day.'
              : 'Your people, your pages, your next lovely idea.'}
          </p>
          <form onSubmit={submit} noValidate>
            {signup && (
              <Field label="Your name" error={errors.name}>
                <input
                  autoComplete="name"
                  autoFocus
                  maxLength={60}
                  value={form.name}
                  onChange={set('name')}
                  placeholder="How should we call you?"
                  required
                />
              </Field>
            )}
            <Field label="Email address" error={errors.email}>
              <input
                type="email"
                autoComplete="email"
                autoFocus={!signup}
                maxLength={120}
                value={form.email}
                onChange={set('email')}
                placeholder="you@somewhere.lovely"
                required
              />
            </Field>
            <Field label="Password" error={errors.password}>
              <div className="password-input">
                <input
                  type={show ? 'text' : 'password'}
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  maxLength={100}
                  value={form.password}
                  onChange={set('password')}
                  placeholder={signup ? 'At least 8 characters' : 'Your little secret'}
                  required
                />
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShow(!show)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
            {errors.form && (
              <div className="form-error" role="alert">
                {errors.form}
              </div>
            )}
            <Button type="submit" className="full-width" loading={busy}>
              {signup ? 'Create my little studio' : 'Welcome back'}
              <Heart size={17} />
            </Button>
          </form>
          <p className="auth-switch">
            {signup ? 'Already part of the lovely?' : 'New around here?'}{' '}
            <Link to={signup ? '/login' : '/signup'} state={location.state}>
              {signup ? 'Log in' : 'Make an account'}
            </Link>
          </p>
          <div className="demo-divider">
            <span>JUST HAVING A LOOK?</span>
          </div>
          <div className="demo-logins">
            <Button
              variant="secondary"
              loading={busy}
              onClick={(e) => submit(e, { email: 'arjun@dearly.local', password: 'Dearly@123' })}
            >
              Explore the demo studio
            </Button>
            <button
              className="text-link"
              disabled={busy}
              onClick={(e) => submit(e, { email: 'admin@dearly.local', password: 'Admin@123' })}
            >
              Open admin demo
            </button>
          </div>
        </div>
        <div className="auth-bottom">A little page. A lot of love.</div>
      </div>
      <div className="auth-art-side">
        <div className="auth-art-grain" />
        <span className="auth-art-note">the little things are the big things.</span>
        <div className="auth-polaroid">
          <img src="/demo/photo-1.webp" alt="Friends making memories together" />
          <span>more days with your favourite people ♡</span>
        </div>
        <Flower2 className="auth-flower" size={100} strokeWidth={1} />
        <div className="auth-art-copy">
          <h2>
            For the people
            <br />
            who make your
            <br />
            <em>world a little softer.</em>
          </h2>
          <span>Give them a little corner of it.</span>
        </div>
      </div>
    </div>
  );
}
