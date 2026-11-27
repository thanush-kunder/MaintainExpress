import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('maintainxpress_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem('maintainxpress_token') || null;
  });
  const [isLoading, setIsLoading] = useState(true);

  // Verify authentication on initial mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('maintainxpress_token');
      if (storedToken) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data.user);
          localStorage.setItem('maintainxpress_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.warn('[Auth] Token validation failed:', err.message);
          logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token: newToken, user: newUser } = res.data;

    setToken(newToken);
    setUser(newUser);

    localStorage.setItem('maintainxpress_token', newToken);
    localStorage.setItem('maintainxpress_user', JSON.stringify(newUser));

    return newUser;
  };

  const register = async (userData) => {
    const res = await authAPI.register(userData);
    const { token: newToken, user: newUser } = res.data;

    setToken(newToken);
    setUser(newUser);

    localStorage.setItem('maintainxpress_token', newToken);
    localStorage.setItem('maintainxpress_user', JSON.stringify(newUser));

    return newUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('maintainxpress_token');
    localStorage.removeItem('maintainxpress_user');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('maintainxpress_user', JSON.stringify(updatedUser));
  };

  const isManager = user?.role === 'manager';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isManager,
        isLoading,
        login,
        register,
        logout,
        updateUser,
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
