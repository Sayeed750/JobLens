import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProfile, loginRequest, registerRequest } from '../services/api.js';

const storage = {
  get: (key) => {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.localStorage.getItem(key);
  },
  set: (key, value) => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(key, value);
  },
  remove: (key) => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.removeItem(key);
  }
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => storage.get('authToken'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState(null);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    storage.remove('authToken');
  }, []);

  useEffect(() => {
    let isActive = true;

    if (!token) {
      setLoading(false);
      return undefined;
    }

    const loadProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const profile = await fetchProfile(token);
        if (isActive) {
          setUser(profile.user);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message);
          logout();
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [token, logout]);

  const runAuthFlow = useCallback(async (action, payload) => {
    setLoading(true);
    setError(null);
    try {
      const result = await action(payload);
      setToken(result.token);
      setUser(result.user);
      storage.set('authToken', result.token);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback((payload) => runAuthFlow(registerRequest, payload), [runAuthFlow]);
  const login = useCallback((payload) => runAuthFlow(loginRequest, payload), [runAuthFlow]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      error,
      register,
      login,
      logout
    }),
    [token, user, loading, error, register, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
