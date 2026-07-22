import { createContext, useState, useEffect } from 'react';
import { getAccessToken, setAccessToken, setRefreshToken, clearAuth } from '../utils/storage';
import api from '../api/axios';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ id: payload.id, userType: payload.userType, email: payload.email });
      } catch {
        clearAuth();
      }
    }
  }, []);

  const login = async (userType, email, password) => {
    const endpoint = userType === 'buyer' ? '/auth/buyer/login' : '/auth/vendor/login';
    const { data } = await api.post(endpoint, { email, password });
    if (data.Success) {
      setAccessToken(data.Result.accessToken);
      setRefreshToken(data.Result.refreshToken);
      const payload = JSON.parse(atob(data.Result.accessToken.split('.')[1]));
      setUser({ id: payload.id, userType: payload.userType, email: payload.email });
    } else {
      throw new Error(data.Error || 'Login failed');
    }
  };

  const logout = () => {
    clearAuth();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};