import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  CheckCircle,
  Bell,
  AlertCircle,
  Trophy,
  MessageCircle,
  HelpCircle,
  Zap,
} from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

    useEffect(() => {
      const fetchNotifications = async () => {
        try {
          const res = await axios.get('/api/notifications');

          setNotifications(res.data.notifications || []);
        } catch (error) {
          console.error('Error fetching notifications:', error);
        } finally {
          setLoading(false);
        }
      };

      if (user) {
        fetchNotifications();

        const interval = setInterval(fetchNotifications, 5000); // 🔥 every 5 sec

        return () => clearInterval(interval);
      } else {
        setLoading(false);
      }
    }, [user]);

  const markAllAsRead = async () => {
    try {
      await axios.put(
        '/api/notifications/read-all',
        {}
      );

      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read: true }))
      );
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const markSingleAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, read: true } : n
        )
      );
    } catch (err) {
      console.error('Error marking read:', err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`/api/notifications/${id}`);

      setNotifications((prev) =>
        prev.filter((n) => n._id !== id)
      );
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="text-green-500 mt-1" size={20} />;
      case 'error':
        return <AlertCircle className="text-red-500 mt-1" size={20} />;
      case 'points':
        return <Trophy className="text-yellow-500 mt-1" size={20} />;
      case 'answer':
        return <MessageCircle className="text-indigo-500 mt-1" size={20} />;
      case 'question':
        return <HelpCircle className="text-purple-500 mt-1" size={20} />;
      case 'urgent_question':
        return <Zap className="text-fuchsia-500 mt-1 fill-fuchsia-100" size={20} />;
      default:
        return <Bell className="text-gray-500 mt-1" size={20} />;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] text-lg text-gray-600">
        Loading...
      </div>
    );
  }

  if (!notifications.length) {
    return (
      <div className="flex flex-col items-center justify-center text-center min-h-[60vh] px-4 space-y-6">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center shadow-xl shadow-violet-500/20">
          <Bell size={40} className="text-violet-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-display font-bold text-slate-800">
            All Caught Up!
          </h2>
          <p className="text-slate-500 max-w-sm mx-auto">
            You don't have any new notifications at the moment.
          </p>
        </div>
        <Link
          to="/resources"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all duration-300"
        >
          Browse Resources
        </Link>
      </div>
    );
  }

  const groupedNotifications = notifications.reduce((acc, n) => {
    const date = new Date(n.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let label;
    if (date.toDateString() === today.toDateString()) {
      label = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      label = 'Yesterday';
    } else {
      label = date.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
    }

    if (!acc[label]) acc[label] = [];
    acc[label].push(n);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Bell size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-black text-slate-800 tracking-tight">Notifications</h1>
            <p className="text-sm font-medium text-slate-500">Stay updated on your activity</p>
          </div>
        </div>

        <button
          onClick={markAllAsRead}
          className="px-5 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-600 font-bold hover:border-violet-300 hover:text-violet-600 hover:shadow-md transition-all shadow-sm"
        >
          Mark all as read
        </button>
      </div>

      <div className="space-y-8">
        {Object.entries(groupedNotifications).map(([dateLabel, notifs]) => (
          <div key={dateLabel} className="space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider pl-3 border-l-4 border-violet-400">
              {dateLabel}
            </h3>
            <div className="space-y-4">
              {notifs.map((n) => (
                <div
                  key={n._id}
                  onClick={() => {
                    markSingleAsRead(n._id);
                    if (n.link) navigate(n.link);
                  }}
                  className={`group relative flex items-start justify-between gap-4 p-5 rounded-3xl border transition-all duration-300 cursor-pointer ${
                    n.read
                      ? 'bg-transparent border-slate-200/60 opacity-70 hover:opacity-100 hover:bg-white hover:shadow-lg hover:shadow-slate-200/30'
                      : 'bg-white/80 backdrop-blur-sm border-violet-200 shadow-xl shadow-violet-500/10 hover:shadow-2xl hover:shadow-violet-500/20 hover:-translate-y-0.5'
                  }`}
                >
                  {!n.read && (
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-violet-500 to-fuchsia-500 rounded-l-3xl rounded-r-none" />
                  )}
                  
                  <div className="flex gap-4 flex-1 items-start ml-2">
                    <div className={`mt-0.5 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                      n.read 
                        ? 'bg-slate-50 border border-slate-100 placeholder-slate-400 opacity-60' 
                        : n.type === 'urgent_question'
                        ? 'bg-gradient-to-br from-fuchsia-100 to-rose-100 border border-fuchsia-200 shadow-md shadow-fuchsia-500/20'
                        : 'bg-gradient-to-br from-violet-50 to-fuchsia-50 border border-violet-100 shadow-md'
                    }`}>
                      {getIcon(n.type)}
                    </div>

                    <div className="flex-1 space-y-1">
                      <h3 className={`font-bold ${n.read ? 'text-slate-600' : 'text-slate-800'}`}>
                        {n.title || 'Notification'}
                      </h3>

                      <p className="text-[15px] text-slate-500 leading-relaxed max-w-2xl">
                        {n.message}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold text-slate-400">
                          {new Date(n.createdAt).toLocaleString(undefined, {
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>

                        {n.type && (
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-slate-100 text-slate-500">
                            {n.type}
                          </span>
                        )}

                        {!n.read && (
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-violet-100 text-violet-700">
                            New
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(n._id);
                    }}
                    className="mt-2 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete notification"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}