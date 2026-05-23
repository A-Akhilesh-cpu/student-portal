import { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(() => {
    const stored = localStorage.getItem('userInfo');
    return stored ? JSON.parse(stored) : null;
  });

  const navigate = useNavigate();

  const login = async (email, password) => {
    const data = await loginUser(email, password);
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUserInfo(data);
    if (data.role === 'admin') navigate('/admin/dashboard');
    else if (data.role === 'student') navigate('/student/dashboard');
    else navigate('/faculty/dashboard');
  };

  const register = async (name, email, password, role) => {
    const data = await registerUser(name, email, password, role);
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUserInfo(data);
    if (data.role === 'admin') navigate('/admin/dashboard');
    else if (data.role === 'student') navigate('/student/dashboard');
    else navigate('/faculty/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUserInfo(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ userInfo, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);