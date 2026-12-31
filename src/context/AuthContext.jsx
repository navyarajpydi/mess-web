import { createContext, useContext, useEffect, useState } from 'react';
import { coreApi } from '../api/coreApi';

const AuthContext = createContext(null);
const TOKEN_KEY = 'messmate_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [hostel, setHostel] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  function persistSession(data) {
    setToken(data.token);
    setUser(data.user);
    setHostel(data.hostel || null);
    localStorage.setItem(TOKEN_KEY, data.token);
  }

  function logout() {
    setToken('');
    setUser(null);
    setHostel(null);
    localStorage.removeItem(TOKEN_KEY);
  }

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    coreApi
      .me(token)
      .then((data) => {
        if (!active) return;
        persistSession(data);
      })
      .catch(() => {
        if (!active) return;
        logout();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, hostel, loading, persistSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
