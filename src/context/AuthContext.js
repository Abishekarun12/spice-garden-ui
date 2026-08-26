import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../api/endpoints";
import { getToken, setToken, clearToken, setUnauthorizedHandler } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session
  const [authError, setAuthError] = useState(null);

  const loadCurrentUser = useCallback(async () => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.me();
      setUser(data.user);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
    // If any API call ever comes back 401 (expired/revoked token), drop back
    // to the login screen instead of leaving the UI stuck on failed requests.
    setUnauthorizedHandler(() => setUser(null));
  }, [loadCurrentUser]);

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    const { data } = await api.login(email, password);
    setToken(data.access_token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Token may already be invalid server-side — clear local state regardless.
    }
    clearToken();
    setUser(null);
  }, []);

  // Permission-based gate for UI elements — mirrors the `permission:...`
  // middleware enforced on the backend, so buttons hidden here would also
  // be rejected with a 403 if somehow clicked.
  const can = useCallback(
    (permission) => Boolean(user?.permissions?.includes(permission)),
    [user]
  );

  const value = useMemo(
    () => ({ user, loading, authError, setAuthError, login, logout, can }),
    [user, loading, authError, login, logout, can]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
