/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Browsing works without an account, so a failure here just means "signed out".
    // On a sign-in link this answer can arrive after verify() has signed someone in; keep that user.
    api('/auth/me')
      .then((data) => setUser((current) => current ?? data.user))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const verify = useCallback(async (token) => {
    const data = await api('/auth/verify', { method: 'POST', body: { token } });
    setUser(data.user);
  }, []);

  const signOut = useCallback(async () => {
    await api('/auth/logout', { method: 'POST', body: {} });
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, verify, signOut }), [user, ready, verify, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The emailed link may open in a new tab, so the page to return to is kept in localStorage.
const RETURN_KEY = 'sias:return-to';

export const rememberReturn = (path) => localStorage.setItem(RETURN_KEY, path);

export function takeReturn() {
  const path = localStorage.getItem(RETURN_KEY);
  localStorage.removeItem(RETURN_KEY);
  return path && /^\/(?![/\\])/.test(path) ? path : '/sessions';
}
