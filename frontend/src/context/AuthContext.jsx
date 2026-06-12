import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    const { accessToken, token, role, fullName, name, email, userId, id, className, classId } = response.data;
    
    const finalToken = accessToken || token;
    const finalName = fullName || name || 'User';
    const finalId = userId || id;
    
    const userData = { token: finalToken, role, name: finalName, email, id: finalId, className: className || null, classId: classId || null };
    localStorage.setItem('token', finalToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return role;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
