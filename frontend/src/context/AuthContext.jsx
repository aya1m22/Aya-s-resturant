import { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const res = await api.get('profile/');
          setUser(res.data);
        } catch (error) {
          console.error('Failed to fetch user profile', error);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('auth/login/', { email, password });
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    // persist the mock user object so mockApi can reconstruct on reload
    if (res.data.user) {
      localStorage.setItem('mock_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      return res.data.user;
    }
    const profileRes = await api.get('profile/');
    if (profileRes.data) {
      localStorage.setItem('mock_user', JSON.stringify(profileRes.data));
      setUser(profileRes.data);
    }
    return profileRes.data;
  };

  const logout = async () => {
    try {
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        await api.post('auth/logout/', { refresh });
      }
    } catch {
      // Best-effort logout; local cleanup still runs below.
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('mock_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
