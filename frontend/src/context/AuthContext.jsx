import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,          setUser]          = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('unilearn_cart') || '[]'); } catch { return []; }
  });

  // ── Boot: restore session ──────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('unilearn_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      axios.get('/api/auth/me')
        .then(res => { setUser(res.data.user); })
        .catch(() => {
          localStorage.removeItem('unilearn_token');
          delete axios.defaults.headers.common['Authorization'];
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ── Fetch notifications whenever user changes ──────────────────────────────
  const fetchNotifications = useCallback(async () => {
    if (!user) { setNotifications([]); setUnreadCount(0); return; }
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount((res.data.notifications || []).filter(n => !n.read).length);
    } catch { /* silent */ }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds while logged in
    if (!user) return;
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications, user]);

  // ── Mark one notification as read ─────────────────────────────────────────
  const markOneRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  // ── Mark all as read ──────────────────────────────────────────────────────
  const markAllRead = async () => {
    try {
      await axios.put('/api/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
  };

  // ── Delete one ────────────────────────────────────────────────────────────
  const deleteNotification = async (id) => {
    try {
      await axios.delete(`/api/notifications/${id}`);
      setNotifications(prev => {
        const removed = prev.find(n => n._id === id);
        if (removed && !removed.read) setUnreadCount(c => Math.max(0, c - 1));
        return prev.filter(n => n._id !== id);
      });
    } catch { /* silent */ }
  };

  // ── Clear all ─────────────────────────────────────────────────────────────
  const clearAllNotifications = async () => {
    try {
      await axios.delete('/api/notifications');
      setNotifications([]);
      setUnreadCount(0);
    } catch { /* silent */ }
  };

  // ── Auth actions ──────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await axios.post('/api/auth/login', { email, password });
    localStorage.setItem('unilearn_token', res.data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    setUser(res.data.user);
    return res.data;
  };

  const register = async (data) => {
    const res = await axios.post('/api/auth/register', data);
    localStorage.setItem('unilearn_token', res.data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('unilearn_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  // ── Cart ──────────────────────────────────────────────────────────────────
  const addToCart = (resource) => {
    setCart(prev => {
      if (prev.find(r => r._id === resource._id)) return prev;
      const updated = [...prev, resource];
      localStorage.setItem('unilearn_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => {
      const updated = prev.filter(r => r._id !== id);
      localStorage.setItem('unilearn_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('unilearn_cart');
  };

  return (
    <AuthContext.Provider value={{
      user, setUser, loading,
      login, register, logout,
      cart, addToCart, removeFromCart, clearCart,
      notifications, unreadCount,
      markOneRead, markAllRead,
      deleteNotification, clearAllNotifications,
      fetchNotifications,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
