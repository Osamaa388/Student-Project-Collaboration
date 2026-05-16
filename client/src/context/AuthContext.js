import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axiosConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('spct_user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/login', credentials);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Login failed');
      }
      localStorage.setItem('spct_token', response.data.token);
      localStorage.setItem('spct_user', JSON.stringify(response.data.user));
      setUser(response.data.user);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Unable to login';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/register', payload);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Registration failed');
      }
      localStorage.setItem('spct_token', response.data.token);
      localStorage.setItem('spct_user', JSON.stringify(response.data.user));
      setUser(response.data.user);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Unable to create account';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('spct_token');
    localStorage.removeItem('spct_user');
    setUser(null);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('spct_user', JSON.stringify(userData));
  };

  useEffect(() => {
    const token = localStorage.getItem('spct_token');
    if (!token) {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
