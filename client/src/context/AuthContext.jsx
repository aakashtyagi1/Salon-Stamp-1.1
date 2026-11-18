import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [salon, setSalon] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('salonperks_token'));
  const [loading, setLoading] = useState(true);

  // Initialize and check current user session on load
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('salonperks_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            setSalon(res.data.salon);
          }
        } catch (err) {
          console.warn('Session expired or invalid, logging out.');
          localStorage.removeItem('salonperks_token');
          localStorage.removeItem('salonperks_user');
          setUser(null);
          setSalon(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data.success) {
      const { token: newToken, user: newUser, salon: newSalon } = res.data;
      localStorage.setItem('salonperks_token', newToken);
      setToken(newToken);
      setUser(newUser);
      setSalon(newSalon);
      return res.data;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const registerSalon = async (formData) => {
    const res = await api.post('/auth/register-salon', formData);
    if (res.data.success) {
      const { token: newToken, user: newUser, salon: newSalon } = res.data;
      localStorage.setItem('salonperks_token', newToken);
      setToken(newToken);
      setUser(newUser);
      setSalon(newSalon);
      return res.data;
    }
    throw new Error(res.data.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('salonperks_token');
    localStorage.removeItem('salonperks_user');
    setUser(null);
    setSalon(null);
    setToken(null);
  };

  const refreshSalon = async () => {
    try {
      const res = await api.get('/salon/my-salon');
      if (res.data.success) {
        setSalon(res.data.salon);
      }
    } catch (err) {
      console.error('Error refreshing salon data:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        salon,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isSuperAdmin: user?.role === 'superadmin',
        isSalonOwner: user?.role === 'salon_owner',
        login,
        registerSalon,
        logout,
        refreshSalon,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
