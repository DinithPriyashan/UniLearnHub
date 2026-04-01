import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Trash2, CheckCircle } from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get('/api/notifications', {
          headers: {
            Authorization: `Bearer ${user.token}`, // ✅ FIXED
          },
        });

        setNotifications(response.data.notifications);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const markAllAsRead = async () => {
    try {
      await axios.put(
        '/api/notifications/read-all', // ✅ FIXED
        {},
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      setNotifications(
        notifications.map((n) => ({ ...n, read: true }))
      );
    } catch (error) {
      console.error('Error marking notifications:', error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`/api/notifications/${id}`, { // ✅ FIXED
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      setNotifications(
        notifications.filter((n) => n._id !== id)
      );
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  if (loading) {
    return <div className="text-center text-xl mt-10">Loading...</div>;
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center mt-20 text-center">
        <CheckCircle size={40} className="text-gray-400" />
        <h2 className="text-xl mt-4">No Notifications</h2>
        <Link to="/resources" className="btn-primary mt-4">
          Browse Resources
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Notifications</h1>

      <button onClick={markAllAsRead} className="btn-primary mb-4">
        Mark All as Read
      </button>

      {notifications.map((notification) => (
        <div
          key={notification._id}
          className={`p-4 mb-3 border rounded ${
            notification.read ? 'bg-gray-100' : 'bg-white'
          }`}
        >
          <p>{notification.message}</p>
          <small>
            {new Date(notification.createdAt).toLocaleString()}
          </small>

          <button
            onClick={() => deleteNotification(notification._id)}
            className="text-red-500 ml-4"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}