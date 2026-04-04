import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BookOpen, Search, MessageSquare, Upload, ShoppingCart,
  Shield, Trophy, Bell, Menu, X, LogOut, Home, BookMarked, Lock
} from 'lucide-react';

export default function Layout() {
  const { user, logout, cart } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await axios.get('/api/notifications/unread-count');
        setUnreadCount(res.data.count || 0);
      } catch (err) {}
    };

    if (user) {
      fetchUnread();
      const interval = setInterval(fetchUnread, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const navLinks = [
    { to: '/',            label: 'Home',        icon: Home        },
    { to: '/resources',   label: 'Resources',   icon: BookOpen    },
    { to: '/questions',   label: 'Q&A',         icon: MessageSquare },
    { to: '/search',      label: 'Search',      icon: Search      },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy      },
  ];

  const isActive = (p) => p === '/' ? location.pathname === '/' : location.pathname.startsWith(p);
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen page-bg flex flex-col">

      {/* Admin banner */}
      {user?.role === 'admin' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-amber-700">
            <Shield size={12} />
            <span className="font-medium">Admin Mode Active</span>
            <span className="text-amber-500 hidden sm:inline">— Full platform access</span>
          </div>
          <Link to="/admin" className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 font-medium transition-all">
            Open Admin Panel →
          </Link>
        </div>
      )}

      {/* ── Dark Navbar ── */}
      <nav className="sticky top-0 z-50 bg-gray-900 border-b border-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shadow-sm">
              <BookMarked size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-lg text-white hidden sm:block">
              UniLearn<span className="text-teal-400"> Hub+</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                  ${isActive(to)
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800'}`}>
                <Icon size={15} />{label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Upload button */}
                <Link to="/upload"
                  className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-teal-500 hover:bg-teal-400 text-white transition-all active:scale-95">
                  <Upload size={14} /> Upload
                </Link>

                {/* Cart */}
                <Link to="/cart" className="relative p-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-xl transition-all">
                  <ShoppingCart size={18} />
                  {cart.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                      {cart.length}
                    </span>
                  )}
                </Link>

                {/* Notifications */}
                <Link to="/notifications" className="relative p-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-xl transition-all">
                  <Bell size={18} />
                  {/* Display notification count */}
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-sm">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile avatar */}
                <Link to="/profile"
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-gray-800 transition-all">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold
                    ${user.role === 'admin' ? 'bg-amber-400 text-gray-900' : 'bg-teal-500 text-white'}`}>
                    {user.role === 'admin' ? <Shield size={14} /> : user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden md:block text-sm text-gray-200 font-medium">{user.name?.split(' ')[0]}</span>
                </Link>

                {/* Admin button */}
                {user.role === 'admin' && (
                  <Link to="/admin"
                    className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm bg-amber-400 hover:bg-amber-300 text-gray-900 transition-all">
                    <Shield size={13} /> Admin
                  </Link>
                )}

                {/* Logout */}
                <button onClick={handleLogout}
                  className="hidden md:flex p-2 text-gray-400 hover:text-rose-400 hover:bg-gray-800 rounded-xl transition-all">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="flex gap-2 items-center">
               
                <Link to="/login"
                  className="text-sm font-medium px-4 py-2 rounded-xl text-gray-200 hover:text-white border border-gray-700 hover:border-gray-500 hover:bg-gray-800 transition-all">
                  Login
                </Link>
                <Link to="/register"
                  className="text-sm font-medium px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white transition-all active:scale-95">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-all">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* ── Mobile menu ── */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-800 bg-gray-900 px-4 py-3 space-y-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${isActive(to)
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/20'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800'}`}>
                <Icon size={16} /> {label}
              </Link>
            ))}
            {user && (
              <Link to="/upload" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-800">
                <Upload size={16} /> Upload
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20">
                <Shield size={16} /> Admin Panel
              </Link>
            )}
            {!user && (
              <Link to="/login?tab=admin" onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400">
                <Lock size={16} /> Admin Login
              </Link>
            )}
            {user && (
              <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-gray-800 w-full transition-all">
                <LogOut size={16} /> Logout
              </button>
            )}
          </div>
        )}
      </nav>

      <main className="flex-1"><Outlet /></main>

      {/* Footer — also dark to complement the navbar */}
      <footer className="bg-gray-900 border-t border-gray-800 py-6 px-6 text-center text-gray-500 text-sm">
        © 2024 UniLearn Hub+ · Smart Notes, Past Papers &amp; Verified Q&amp;A Platform
      </footer>
    </div>
  );
}
