import React, { Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AppProvider, useApp } from './lib/context';
import { Loading, Brand } from './components/UI';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Studio from './components/Studio';
import Dashboard from './pages/Dashboard';
import Templates from './pages/Templates';
import './styles.css';

const Wizard = lazy(() => import('./pages/Wizard'));
const PublicWish = lazy(() => import('./pages/PublicWish'));
const Insights = lazy(() => import('./pages/Insights'));
const Admin = lazy(() => import('./pages/Admin'));
function Protected({ children, admin = false }) {
  const { user, ready } = useApp();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;
  return children;
}
class Boundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error)
      return (
        <div className="fatal">
          <Brand />
          <h1>A little hiccup.</h1>
          <p>Please reload the page to start fresh.</p>
          <button className="btn btn-primary" onClick={() => location.reload()}>
            Reload page
          </button>
        </div>
      );
    return this.props.children;
  }
}
function App() {
  return (
    <Boundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/signup" element={<Auth signup />} />
              <Route
                element={
                  <Protected>
                    <Studio />
                  </Protected>
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/create" element={<Wizard />} />
                <Route path="/create/:id/review" element={<Wizard review />} />
                <Route path="/pages/:id/edit" element={<Wizard />} />
                <Route path="/pages/:id/insights" element={<Insights />} />
                <Route
                  path="/admin"
                  element={
                    <Protected admin>
                      <Admin />
                    </Protected>
                  }
                />
              </Route>
              <Route path="/templates" element={<Templates />} />
              <Route path="/w/:slug" element={<PublicWish />} />
              <Route path="/preview/:templateId" element={<PublicWish preview />} />
              <Route
                path="*"
                element={
                  <div className="not-found">
                    <Brand />
                    <span className="eyebrow">A LITTLE LOST?</span>
                    <h1>
                      This page hasn’t
                      <br />
                      been written yet.
                    </h1>
                    <p>There are lovely things waiting back home.</p>
                    <Link className="btn btn-primary" to="/">
                      Back to Dearly
                    </Link>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </Boundary>
  );
}
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
createRoot(document.getElementById('root')).render(<App />);
