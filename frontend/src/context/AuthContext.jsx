import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  // Bootstrap: restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('campusgate_token');
    const stored = localStorage.getItem('campusgate_user');
    if (token && stored) {
      setUser(JSON.parse(stored));
      // Refresh from server
      authAPI.getMe()
        .then(({ data }) => {
          setUser(data.user);
          setStudentProfile(data.studentProfile);
          localStorage.setItem('campusgate_user', JSON.stringify(data.user));
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('campusgate_token', data.token);
    localStorage.setItem('campusgate_user', JSON.stringify(data.user));
    setUser(data.user);
    setStudentProfile(data.studentProfile);
    toast.success(`Welcome back, ${data.user.name}!`);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('campusgate_token');
    localStorage.removeItem('campusgate_user');
    setUser(null);
    setStudentProfile(null);
    setNotifications([]);
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await authAPI.getNotifications();
      setNotifications(data.notifications || []);
    } catch {
      // silent
    }
  }, []);

  const markRead = useCallback(async (id) => {
    await authAPI.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllRead = useCallback(async () => {
    await authAPI.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Push a notification received via socket into state
  const pushNotification = useCallback((notif) => {
    setNotifications((prev) => [{ ...notif, _id: Date.now().toString(), read: false }, ...prev].slice(0, 50));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider value={{
      user, studentProfile, loading,
      notifications, unreadCount,
      login, logout,
      fetchNotifications, markRead, markAllRead, pushNotification,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
