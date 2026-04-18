import { useState, useCallback } from 'react';
import { loginWithPin, openSession, closeSession, getSessionSummary } from '../services/api';

const STORAGE_KEY = 'cafeteria_user';
const SESSION_KEY = 'cafeteria_session';

export const useAuth = () => {
  const [user, setUser]       = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
  });
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const login = useCallback(async (pin) => {
    setLoading(true);
    setError(null);
    try {
      const res  = await loginWithPin(pin);
      const userData = res.data;
      setUser(userData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));

      // Abrir sesión de caja automáticamente
      const sessionRes = await openSession(userData.id, userData.name);
      const sessionData = sessionRes.data;
      setSession(sessionData);
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));

      return { user: userData, session: sessionData };
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    // La sesión se cierra en el modal de cierre de caja, no aquí
    setUser(null);
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  const endSession = useCallback(async () => {
    if (!session) return null;
    try {
      const res = await closeSession(session.id);
      const summary = await getSessionSummary(session.id);
      setSession(null);
      localStorage.removeItem(SESSION_KEY);
      return summary.data;
    } catch (err) {
      console.error('[useAuth] endSession:', err.message);
      throw err;
    }
  }, [session]);

  return { user, session, loading, error, login, logout, endSession };
};
