import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const ProviderAuthContext = createContext(null);

export const ProviderAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('nearby_provider_token') || null);
  const [loading, setLoading] = useState(true);

  const initAuth = async () => {
    const storedToken = localStorage.getItem('nearby_provider_token');
    if (storedToken) {
      try {
        const res = await api.get('/auth/me');
        if (res.data.role === 'provider' || res.data.role === 'admin') {
          setUser(res.data);
          setToken(storedToken);
        } else {
          // Not a provider
          localStorage.removeItem('nearby_provider_token');
          setUser(null);
          setToken(null);
        }
      } catch (err) {
        localStorage.removeItem('nearby_provider_token');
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
      if (data.role !== 'provider' && data.role !== 'admin') {
        return {
          success: false,
          message: 'Access restricted: This account is not registered as a Service Provider.',
        };
      }
      localStorage.setItem('nearby_provider_token', data.token);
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

  const signup = async (formData) => {
    try {
      const res = await api.post('/auth/signup', { ...formData, role: 'provider' });
      const data = res.data;
      localStorage.setItem('nearby_provider_token', data.token);
      setToken(data.token);
      setUser(data);
      return { success: true, data };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('nearby_provider_token');
    setUser(null);
    setToken(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
    } catch (err) {
      console.error('Error refreshing provider:', err);
    }
  };

  return (
    <ProviderAuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        refreshUser,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </ProviderAuthContext.Provider>
  );
};

export const useProviderAuth = () => {
  const ctx = useContext(ProviderAuthContext);
  if (!ctx) throw new Error('useProviderAuth must be used within ProviderAuthProvider');
  return ctx;
};
