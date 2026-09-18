import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nearby_admin_token') || null);
  const [loading, setLoading] = useState(true);

  const initAuth = async () => {
    const storedToken = localStorage.getItem('nearby_admin_token');
    if (storedToken) {
      try {
        const res = await api.get('/auth/me');
        if (res.data.role === 'admin') {
          setUser(res.data);
          setToken(storedToken);
        } else {
          localStorage.removeItem('nearby_admin_token');
          setUser(null);
          setToken(null);
        }
      } catch (err) {
        localStorage.removeItem('nearby_admin_token');
        setUser(null);
        setToken(null);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const data = res.data;
      if (data.role !== 'admin') {
        return {
          success: false,
          message: 'Access restricted: Only administrator accounts can access this portal.',
        };
      }
      localStorage.setItem('nearby_admin_token', data.token);
      setToken(data.token);
      setUser(data);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('nearby_admin_token');
    setUser(null);
    setToken(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
};
