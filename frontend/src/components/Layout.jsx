import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useRef, useEffect } from 'react';
import {
  BookOpen, Search, MessageSquare, Upload, ShoppingCart,
  Shield, Trophy, Bell, Menu, X, LogOut, Home, BookMarked,
  Lock, Sparkles, ChevronRight, Heart, Star, Zap,
  GraduationCap, Users, Award, Globe, Trash2, CheckCheck,
  Info, ThumbsUp, Package, AlertCircle
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════════

const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

// ═══════════════════════════════════════════════════════════════════════════
// Notification Icon Component
// ═══════════════════════════════════════════════════════════════════════════

function NotifIcon({ type }) {
  const iconMap = {
    resource_approved: <CheckCheck size={14} className="text-emerald-500" />,
    resource_rejected: <X size={14} className="text-rose-500" />,
    resource_verified: <Star size={14} className="text-amber-500" />,
    answer_received: <MessageSquare size={14} className="text-teal-500" />,
    best_answer: <Award size={14} className="text-amber-500" />,
    upvote: <ThumbsUp size={14} className="text-teal-400" />,
    purchase: <Package size={14} className="text-emerald-500" />,
    badge: <Award size={14} className="text-amber-400" />,
    system: <Info size={14} className="text-teal-400" />,
  };
  return iconMap[type] || iconMap.system;
}

// ═══════════════════════════════════════════════════════════════════════════
// Notification Dropdown Component
// ═══════════════════════════════════════════════════════════════════════════

function NotificationDropdown({ onClose }) {
  const {
    notifications = [],
    unreadCount = 0,
    markOneRead,
    markAllRead,
    deleteNotification,
    clearAllNotifications,
  } = useAuth();
  const navigate = useNavigate();

  const handleNotificationClick = async (n) => {
    if (!n.read) await markOneRead?.(n._id);
    if (n.link) {
      navigate(n.link);
      onClose();
    }
  };

  return (
    <div
      className="absolute right-0 top-full mt-2 w-80 bg-gray-800/98 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl shadow-black/40 overflow-hidden z-50 animate-slide-down"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-gradient-to-r from-teal-500/10 to-emerald-500/10">
        <div className="flex items-center gap-2">
          <Bell size={15} className="text-teal-400" />
          <span className="font-medium text-white text-sm">Notifications</span>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 bg-teal-500 text-white text-xs rounded-full font-bold">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs text-teal-400 hover:text-teal-300 font-medium transition-colors"
              title="Mark all as read"
            >
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAllNotifications}
              className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
              title="Clear all"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-teal-500/10 to-emerald-500/10 flex items-center justify-center">
              <Bell size={28} className="text-teal-400/40" />
            </div>
            <p className="text-gray-400 text-sm font-medium">No notifications yet</p>
            <p className="text-gray-500 text-xs leading-relaxed">
              You'll be notified about resource approvals,
              <br />
              answers, and more
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {notifications.map((n, idx) => (
              <div
                key={n._id || idx}
                onClick={() => handleNotificationClick(n)}
                className={`group flex items-start gap-3 px-4 py-3 cursor-pointer transition-all hover:bg-white/5 ${
                  !n.read ? 'bg-teal-500/5' : ''
                }`}
              >
                {/* Type icon */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    n.read
                      ? 'bg-white/5'
                      : 'bg-gradient-to-br from-teal-500/20 to-emerald-500/20 border border-teal-500/30'
                  }`}
                >
                  <NotifIcon type={n.type} />
                </div>

                {/* Message */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs leading-relaxed ${
                      n.read ? 'text-gray-400' : 'text-gray-200 font-medium'
                    }`}
                  >
                    {n.message}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {timeAgo(n.createdAt)}
                  </p>
                </div>

                {/* Unread dot + delete */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  {!n.read && (
                    <div className="w-2 h-2 bg-teal-400 rounded-full shadow-sm shadow-teal-400/50" />
                  )}
                  <button
                    onClick={async (e) => {
                      e.stopPropagation();
                      await deleteNotification?.(n._id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-rose-400 transition-all p-1 rounded hover:bg-rose-500/10"
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Layout Component
// ═══════════════════════════════════════════════════════════════════════════

export default function Layout() {
  const { user, logout, cart, unreadCount = 0 } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Track scroll for navbar effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/resources', label: 'Resources', icon: BookOpen },
    { to: '/questions', label: 'Q&A', icon: MessageSquare },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  const isActive = (p) =>
    p === '/' ? location.pathname === '/' : location.pathname.startsWith(p);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <style>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
        .animate-gradient { 
          background-size: 200% 200%; 
          animation: gradient-shift 8s ease infinite; 
        }
        .animate-slide-down { animation: slide-down 0.3s ease-out; }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
      `}</style>

      <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50/30 to-white">
        {/* ══════════ ADMIN BANNER ══════════ */}
        {user?.role === 'admin' && (
          <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 animate-gradient">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  'radial-gradient(circle, #fff 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/90">
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                  </span>
                  <Shield size={13} />
                  <span className="text-xs font-semibold">Admin Mode</span>
                </div>
                <span className="text-white/60 text-xs hidden sm:inline">
                  — Full platform access enabled
                </span>
              </div>
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur text-white text-xs font-semibold transition-all duration-200"
              >
                Admin Panel
                <ChevronRight size={12} />
              </Link>
            </div>
          </div>
        )}

        {/* ══════════ NAVBAR ══════════ */}
        <nav
          className={`sticky top-0 z-50 transition-all duration-500 ${
            scrolled
              ? 'bg-gray-900/95 backdrop-blur-xl shadow-2xl shadow-black/20 border-b border-white/5'
              : 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b border-white/5'
          }`}
        >
          {/* Gradient accent line */}
          <div className="h-[2px] w-full bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500 animate-gradient opacity-80" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="h-16 flex items-center justify-between gap-4">
              {/* ── Logo ── */}
              <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
                <div className="relative">
                  <div className="w-9 h-9 bg-gradient-to-br from-teal-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30 group-hover:shadow-teal-500/50 group-hover:scale-110 transition-all duration-300">
                    <BookMarked size={19} className="text-white" />
                  </div>
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 blur-md opacity-0 group-hover:opacity-40 transition-opacity duration-300" />
                </div>
                <div className="hidden sm:block">
                  <span className="font-display font-extrabold text-lg text-white tracking-tight">
                    Uni
                    <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
                      Learn
                    </span>
                  </span>
                  <span className="text-[9px] text-gray-500 font-medium block -mt-1 tracking-widest uppercase">
                    Hub+
                  </span>
                </div>
              </Link>

              {/* ── Desktop Nav Links ── */}
              <div className="hidden md:flex items-center gap-1">
                {navLinks.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                      isActive(to)
                        ? 'text-white'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {isActive(to) && (
                      <>
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal-500/20 to-emerald-500/20 border border-teal-500/30" />
                        <div className="absolute -bottom-[9px] left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-gradient-to-r from-teal-400 to-emerald-400" />
                      </>
                    )}
                    <Icon
                      size={15}
                      className={`relative z-10 ${
                        isActive(to) ? 'text-teal-400' : ''
                      }`}
                    />
                    <span className="relative z-10">{label}</span>
                  </Link>
                ))}
              </div>

              {/* ── Right Actions ── */}
              <div className="flex items-center gap-2">
                {user ? (
                  <>
                    {/* Upload Button */}
                    <Link
                      to="/upload"
                      className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/20 hover:shadow-lg hover:shadow-teal-500/30 hover:-translate-y-0.5 active:scale-95 overflow-hidden relative group"
                    >
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                          backgroundSize: '200% 100%',
                          animation: 'gradient-shift 2s infinite',
                        }}
                      />
                      <Upload size={14} className="relative z-10" />
                      <span className="relative z-10">Upload</span>
                    </Link>

                    {/* Cart */}
                    <Link
                      to="/cart"
                      className="relative p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200 group"
                    >
                      <ShoppingCart size={18} />
                      {cart?.length > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gradient-to-r from-teal-400 to-emerald-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-md shadow-teal-500/30 border border-gray-900">
                          {cart.length}
                        </span>
                      )}
                    </Link>

                    {/* Notifications */}
                    <div className="relative" ref={notifRef}>
                      <button
                        onClick={() => setNotifOpen(!notifOpen)}
                        className={`relative p-2.5 rounded-xl transition-all duration-200 ${
                          notifOpen
                            ? 'bg-white/10 text-white'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                          <>
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 shadow-sm">
                              <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping opacity-75" />
                            </span>
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-md">
                              {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                          </>
                        )}
                      </button>

                      {notifOpen && (
                        <NotificationDropdown onClose={() => setNotifOpen(false)} />
                      )}
                    </div>

                    {/* Profile Dropdown */}
                    <div className="relative" ref={profileRef}>
                      <button
                        onClick={() => setProfileOpen(!profileOpen)}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-all duration-200"
                      >
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shadow-md transition-all duration-300 ${
                            user.role === 'admin'
                              ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/30'
                              : 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white shadow-teal-500/30'
                          }`}
                        >
                          {user.role === 'admin' ? (
                            <Shield size={14} />
                          ) : (
                            user.name?.[0]?.toUpperCase()
                          )}
                        </div>
                        <div className="hidden md:block text-left">
                          <span className="text-sm text-gray-200 font-semibold block leading-tight">
                            {user.name?.split(' ')[0]}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            {user.points?.toLocaleString() || 0} pts
                          </span>
                        </div>
                      </button>

                      {/* Dropdown Menu */}
                      {profileOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setProfileOpen(false)}
                          />
                          <div className="absolute right-0 top-full mt-2 w-64 z-50 animate-slide-down">
                            <div className="bg-gray-800/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl shadow-black/40 overflow-hidden">
                              {/* Profile Header */}
                              <div className="p-4 border-b border-white/5">
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold shadow-lg ${
                                      user.role === 'admin'
                                        ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                                        : 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white'
                                    }`}
                                  >
                                    {user.name?.[0]?.toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-white">
                                      {user.name}
                                    </div>
                                    <div className="text-xs text-gray-400">
                                      {user.email}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-white/5">
                                  <Star
                                    size={12}
                                    className="text-amber-400 fill-amber-400"
                                  />
                                  <span className="text-xs font-semibold text-amber-300">
                                    {user.points?.toLocaleString() || 0} points
                                  </span>
                                  <div className="flex-1" />
                                  <span className="text-[10px] text-gray-500 uppercase font-medium">
                                    {user.role}
                                  </span>
                                </div>
                              </div>

                              {/* Menu Items */}
                              <div className="p-2">
                                <Link
                                  to="/profile"
                                  onClick={() => setProfileOpen(false)}
                                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200"
                                >
                                  <GraduationCap size={16} className="text-teal-400" />
                                  My Profile
                                </Link>
                                <Link
                                  to="/cart"
                                  onClick={() => setProfileOpen(false)}
                                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200"
                                >
                                  <ShoppingCart size={16} className="text-emerald-400" />
                                  Cart
                                  {cart?.length > 0 && (
                                    <span className="ml-auto text-[10px] font-bold text-teal-400 bg-teal-500/20 px-2 py-0.5 rounded-md">
                                      {cart.length}
                                    </span>
                                  )}
                                </Link>
                                {user.role === 'admin' && (
                                  <Link
                                    to="/admin"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 transition-all duration-200"
                                  >
                                    <Shield size={16} className="text-amber-400" />
                                    Admin Panel
                                  </Link>
                                )}
                              </div>

                              {/* Logout */}
                              <div className="p-2 border-t border-white/5">
                                <button
                                  onClick={() => {
                                    setProfileOpen(false);
                                    handleLogout();
                                  }}
                                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200 w-full"
                                >
                                  <LogOut size={16} />
                                  Sign Out
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex gap-2 items-center">
                    <Link
                      to="/login"
                      className="text-sm font-medium px-4 py-2 rounded-xl text-gray-300 hover:text-white border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all duration-300"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="group relative text-sm font-semibold px-5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/20 hover:shadow-lg hover:shadow-teal-500/30 transition-all duration-300 active:scale-95 overflow-hidden"
                    >
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                          backgroundSize: '200% 100%',
                          animation: 'gradient-shift 2s infinite',
                        }}
                      />
                      <span className="relative z-10">Sign Up</span>
                    </Link>
                  </div>
                )}

                {/* Mobile Hamburger */}
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="md:hidden relative p-2 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <div
                    className={`transition-all duration-300 ${
                      mobileOpen ? 'rotate-90' : ''
                    }`}
                  >
                    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* ── Mobile Menu ── */}
          {mobileOpen && (
            <div className="md:hidden border-t border-white/5 bg-gray-900/98 backdrop-blur-xl animate-slide-down">
              <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
                {/* User info (mobile) */}
                {user && (
                  <div className="flex items-center gap-3 px-3 py-3 mb-3 rounded-xl bg-white/5 border border-white/5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                        user.role === 'admin'
                          ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                          : 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white'
                      }`}
                    >
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{user.name}</div>
                      <div className="flex items-center gap-1.5">
                        <Star size={10} className="text-amber-400 fill-amber-400" />
                        <span className="text-xs text-gray-400">
                          {user.points?.toLocaleString() || 0} points
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Nav Links */}
                {navLinks.map(({ to, label, icon: Icon }, idx) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive(to)
                        ? 'bg-gradient-to-r from-teal-500/20 to-emerald-500/10 text-teal-300 border border-teal-500/20'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <Icon size={17} className={isActive(to) ? 'text-teal-400' : ''} />
                    {label}
                    {isActive(to) && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-400 shadow-sm shadow-teal-400/50" />
                    )}
                  </Link>
                ))}

                <div className="border-t border-white/5 my-2" />

                {user ? (
                  <>
                    <Link
                      to="/upload"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                    >
                      <Upload size={17} className="text-teal-400" />
                      Upload Resource
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                    >
                      <GraduationCap size={17} className="text-emerald-400" />
                      My Profile
                    </Link>
                    <button
                      onClick={() => setNotifOpen(!notifOpen)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200 w-full"
                    >
                      <Bell size={17} />
                      Notifications
                      {unreadCount > 0 && (
                        <span className="ml-auto px-2 py-0.5 bg-rose-500 text-white text-xs rounded-full font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/15 transition-all duration-200"
                      >
                        <Shield size={17} className="text-amber-400" />
                        Admin Panel
                      </Link>
                    )}

                    <div className="border-t border-white/5 my-2" />

                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-all duration-200 w-full"
                    >
                      <LogOut size={17} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                    >
                      <Lock size={17} />
                      Login
                    </Link>
                    <Link
                      to="/login?tab=admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-amber-400 hover:bg-amber-500/10 transition-all duration-200"
                    >
                      <Shield size={17} className="text-amber-400" />
                      Admin Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-500 to-emerald-500 text-white mt-1 shadow-lg shadow-teal-500/20"
                    >
                      <Sparkles size={15} />
                      Create Free Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </nav>

        {/* ══════════ MAIN ══════════ */}
        <main className="flex-1">
          <Outlet />
        </main>

        {/* ══════════ FOOTER ══════════ */}
        <footer className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-900 to-gray-950" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'radial-gradient(circle, #fff 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-cyan-500/10 blur-3xl" />

          <div className="relative">
            <div className="h-[1px] bg-gradient-to-r from-transparent via-teal-500/30 to-transparent" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
                {/* Brand */}
                <div className="space-y-4">
                  <Link to="/" className="flex items-center gap-2.5 group">
                    <div className="w-9 h-9 bg-gradient-to-br from-teal-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:shadow-teal-500/40 transition-all duration-300">
                      <BookMarked size={18} className="text-white" />
                    </div>
                    <span className="font-display font-extrabold text-lg text-white">
                      Uni
                      <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
                        Learn
                      </span>
                    </span>
                  </Link>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Smart academic resource platform with verified content, community
                    trust scores, and gamified learning.
                  </p>
                  <div className="flex gap-2">
                    {[Globe, Star, Zap].map((Icon, idx) => (
                      <div
                        key={idx}
                        className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 hover:text-teal-400 hover:bg-teal-500/10 hover:border-teal-500/20 transition-all duration-200 cursor-pointer"
                      >
                        <Icon size={14} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Links */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full bg-gradient-to-b from-teal-400 to-emerald-500" />
                    Quick Links
                  </h3>
                  <ul className="space-y-2.5">
                    {[
                      { to: '/resources', label: 'Browse Resources' },
                      { to: '/questions', label: 'Q&A Forum' },
                      { to: '/leaderboard', label: 'Leaderboard' },
                      { to: '/search', label: 'Search' },
                    ].map((link) => (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          className="text-sm text-gray-500 hover:text-teal-400 transition-colors duration-200 flex items-center gap-2 group"
                        >
                          <ChevronRight
                            size={12}
                            className="text-gray-600 group-hover:text-teal-500 group-hover:translate-x-0.5 transition-all"
                          />
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* For Students */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full bg-gradient-to-b from-emerald-400 to-green-500" />
                    For Students
                  </h3>
                  <ul className="space-y-2.5">
                    {[
                      { to: '/upload', label: 'Upload Resources' },
                      { to: '/register', label: 'Create Account' },
                      { to: '/login', label: 'Sign In' },
                      { to: '/cart', label: 'Shopping Cart' },
                    ].map((link) => (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          className="text-sm text-gray-500 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2 group"
                        >
                          <ChevronRight
                            size={12}
                            className="text-gray-600 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all"
                          />
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Stats */}
                <div>
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full bg-gradient-to-b from-amber-400 to-orange-500" />
                    Platform
                  </h3>
                  <div className="space-y-3">
                    {[
                      {
                        icon: BookOpen,
                        label: 'Verified Resources',
                        color: 'text-teal-400',
                      },
                      {
                        icon: Users,
                        label: 'Active Community',
                        color: 'text-emerald-400',
                      },
                      {
                        icon: Award,
                        label: 'Gamified Learning',
                        color: 'text-amber-400',
                      },
                      { icon: Shield, label: 'Trust Scores', color: 'text-cyan-400' },
                    ].map(({ icon: Icon, label, color }) => (
                      <div key={label} className="flex items-center gap-2.5">
                        <Icon size={14} className={color} />
                        <span className="text-sm text-gray-500">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom bar */}
              <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-gray-600 text-xs flex items-center gap-1.5">
                  © 2026 UniLearn Hub+
                  <span className="text-gray-700">·</span>
                  Made with
                  <Heart size={10} className="text-rose-500 fill-rose-500 inline mx-0.5" />
                  for students
                </p>
                <p className="text-gray-700 text-xs">
                  Smart Notes, Past Papers & Verified Q&A Platform
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}