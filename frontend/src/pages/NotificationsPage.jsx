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
      <div className="flex flex-col items-center justify-center text-center min-h-[60vh] px-4">
        <CheckCircle size={42} className="text-gray-400" />
        <h2 className="mt-4 text-2xl font-semibold text-gray-700">
          No Notifications
        </h2>
        <p className="text-gray-500 mt-2">
          You do not have any notifications yet.
        </p>
        <Link
          to="/resources"
          className="mt-5 px-5 py-2.5 rounded-lg bg-teal-600 text-white font-medium hover:bg-teal-700 transition"
        >
          Browse Resources
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>

        <button
          onClick={markAllAsRead}
          className="px-4 py-2 rounded-lg bg-teal-600 text-white font-medium hover:bg-teal-700 transition"
        >
          Mark All as Read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.map((n) => (
          <div
            key={n._id}
            onClick={() => {
              markSingleAsRead(n._id);
              if (n.link) navigate(n.link);
            }}
            className={`flex items-start justify-between gap-4 p-4 rounded-xl border cursor-pointer transition ${
              n.read
                ? 'bg-gray-50 border-gray-200'
                : 'bg-white border-teal-300 shadow-sm hover:shadow-md'
            }`}
          >
            <div className="flex gap-3 flex-1">
              {getIcon(n.type)}

              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">
                  {n.title || 'Notification'}
                </h3>

                <p className="text-sm text-gray-600 mt-1">
                  {n.message}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <small className="text-gray-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </small>

                  {n.type && (
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600 capitalize">
                      {n.type}
                    </span>
                  )}

                  {!n.read && (
                    <span className="text-xs px-2 py-1 rounded-full bg-teal-100 text-teal-700 font-medium">
                      Unread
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
              className="text-red-500 hover:text-red-700 transition mt-1"
              title="Delete notification"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}