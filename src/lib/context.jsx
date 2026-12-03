import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, post } from './api';

const Context = createContext(null);
export function AppProvider({ children }) {
  const [user, setUser] = useState(null),
    [ready, setReady] = useState(false),
    [toasts, setToasts] = useState([]);
  useEffect(() => {
    api('/auth/me')
      .then(setUser)
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  const toast = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  async function logout() {
    try {
      await post('/auth/logout');
      setUser(null);
    } catch (e) {
      toast(e.message, 'error');
    }
  }
  return (
    <Context.Provider value={{ user, setUser, ready, toast, logout }}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span>{t.type === 'error' ? '!' : '✓'}</span>
            {t.message}
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}
export const useApp = () => useContext(Context);
