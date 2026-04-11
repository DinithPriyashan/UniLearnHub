import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  BookOpen, Search, MessageSquare, Upload, ShoppingCart,
  Shield, Trophy, Bell, Menu, X, LogOut, Home, BookMarked,
  Lock, Sparkles, ChevronRight, Heart, Star,
  GraduationCap, Users, Globe, Award
} from 'lucide-react';

export default function Layout() {
  const { user, logout, cart, notifications = [] } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  // Track previous unread IDs to show popups for new ones
  const [prevUnreadIds, setPrevUnreadIds] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get('/api/notifications');
        const notifs = res.data.notifications || [];
        
        const unread = notifs.filter(n => !n.read);
        const unreadIds = unread.map(n => n._id);
        
        setUnreadCount(unread.length);
        
        setPrevUnreadIds(prevIds => {
           if (prevIds.length > 0) {
             const newIds = unreadIds.filter(id => !prevIds.includes(id));
             newIds.forEach(newId => {
                const newNotif = unread.find(n => n._id === newId);
                if (newNotif) {
                  toast.custom((t) => (
                    <div
                      onClick={() => { 
                        toast.dismiss(t.id); 
                        navigate('/notifications'); 
                      }}
                      className="max-w-xs w-full bg-gray-800/95 backdrop-blur-xl border border-white/10 text-white shadow-2xl rounded-2xl pointer-events-auto flex cursor-pointer transform transition-all hover:bg-gray-700/90 animate-slide-up"
                    >
                      <div className="flex-1 w-0 p-4">
                        <div className="flex items-start">
                          <div className="mt-1">
                            <div className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.6)]" />
                          </div>
                          <div className="ml-3 flex-1">
                            <p className="text-sm font-bold text-white">
                              {newNotif.title}
                            </p>
                            <p className="mt-1 text-xs text-gray-300 line-clamp-2">
                              {newNotif.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ), { id: newId, duration: 4000 });
                }
             });
           }
           return unreadIds;
        });
        
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };

    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const unreadResourcesCount = notifications.filter(n => !n.read && ['note', 'past_paper', 'mcq', 'study_guide', 'other', 'resource'].includes(n.type)).length;
  const unreadQuestionsCount = notifications.filter(n => !n.read && ['question', 'urgent_question', 'answer'].includes(n.type)).length;
  const unreadDiscussionsCount = notifications.filter(n => !n.read && ['discussion'].includes(n.type)).length;

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/resources', label: 'Resources', icon: BookOpen, count: unreadResourcesCount },
    { to: '/questions', label: 'Q&A', icon: MessageSquare, count: unreadQuestionsCount },
    { to: '/discussions', label: 'Discussions', icon: Users, count: unreadDiscussionsCount },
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
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite;
        }
        .animate-slide-down { animation: slide-down 0.3s ease-out; }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
      `}</style>

      <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50/30 to-white">
        {user?.role === 'admin' && (
          <div className="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 animate-gradient">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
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

        <nav
          className={`sticky top-0 z-50 transition-all duration-500 ${
            scrolled
              ? 'bg-gray-900/95 backdrop-blur-xl shadow-2xl shadow-black/20 border-b border-white/5'
              : 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b border-white/5'
          }`}
        >
          <div className="h-[2px] w-full bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500 animate-gradient opacity-80" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="h-16 flex items-center justify-between gap-4">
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

              <div className="hidden md:flex items-center gap-1">
                {navLinks.map(({ to, label, icon: Icon, count }) => (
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
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal-500/20 to-emerald-500/20 border border-teal-500/30" />
                    )}
                    {isActive(to) && (
                      <div className="absolute -bottom-[9px] left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-gradient-to-r from-teal-400 to-emerald-400" />
                    )}
                    <Icon
                      size={15}
                      className={`relative z-10 ${isActive(to) ? 'text-teal-400' : ''}`}
                    />
                    <span className="relative z-10">{label}</span>
                    {count > 0 && (
                      <span className="relative z-10 ml-0.5 mt-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-sm ring-2 ring-gray-900 leading-none">
                        {count > 9 ? '9+' : count}
                      </span>
                    )}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {user ? (
                  <>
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

                    <Link
                      to="/cart"
                      className="relative p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200 group"
                    >
                      <ShoppingCart size={18} />
                      {cart.length > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gradient-to-r from-teal-400 to-emerald-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-md shadow-teal-500/30 border border-gray-900">
                          {cart.length}
                        </span>
                      )}
                    </Link>

                    <Link
                      to="/notifications"
                      className="relative p-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-xl transition-all"
                    >
                      <Bell size={18} />
                      {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-sm">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Link>

                    <div className="relative">
                      <button
                        onClick={() => setProfileOpen(!profileOpen)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-white/5 transition-all duration-200"
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold ${
                            user.role === 'admin'
                              ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white'
                              : 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white'
                          }`}
                        >
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                      </button>

                      {profileOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setProfileOpen(false)}
                          />
                          <div className="absolute right-0 top-full mt-2 w-64 z-50 animate-slide-down">
                            <div className="bg-gray-800/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl shadow-black/40 overflow-hidden">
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
                                  <Star size={12} className="text-amber-400 fill-amber-400" />
                                  <span className="text-xs font-semibold text-amber-300">
                                    {user.points?.toLocaleString() || 0} points
                                  </span>
                                  <div className="flex-1" />
                                  <span className="text-[10px] text-gray-500 uppercase font-medium">
                                    {user.role}
                                  </span>
                                </div>
                              </div>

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
                                  {cart.length > 0 && (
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

                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="md:hidden relative p-2 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-all duration-200"
                >
                  <div className={`transition-all duration-300 ${mobileOpen ? 'rotate-90' : ''}`}>
                    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                  </div>
                </button>
              </div>
            </div>
          </div>

          {mobileOpen && (
            <div className="md:hidden border-t border-white/5 bg-gray-900/98 backdrop-blur-xl animate-slide-down">
              <div className="max-w-7xl mx-auto px-4 py-4 space-y-1">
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

                {navLinks.map(({ to, label, icon: Icon, count }, idx) => (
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
                    {count > 0 && (
                      <span className="ml-2 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm leading-none">
                        {count > 9 ? '9+' : count}
                      </span>
                    )}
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

                    <Link
                      to="/notifications"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                    >
                      <Bell size={17} className="text-red-400" />
                      Notifications
                      {unreadCount > 0 && (
                        <span className="ml-auto text-[10px] font-bold text-white bg-red-500 px-2 py-0.5 rounded-md">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Link>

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

        <main className="flex-1">
          <Outlet />
        </main>

        <footer className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-900 to-gray-950" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-cyan-500/10 blur-3xl" />

          <div className="relative">
            <div className="h-[1px] bg-gradient-to-r from-transparent via-teal-500/30 to-transparent" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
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
                    Smart academic resource platform with verified content,
                    community trust scores, and gamified learning.
                  </p>

                  <div className="flex gap-2">
                    {[Globe, Star, Shield].map((Icon, idx) => (
                      <div
                        key={idx}
                        className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-gray-500 hover:text-teal-400 hover:bg-teal-500/10 hover:border-teal-500/20 transition-all duration-200 cursor-pointer"
                      >
                        <Icon size={14} />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full bg-gradient-to-b from-teal-400 to-emerald-500" />
                    Quick Links
                  </h3>
                  <ul className="space-y-2.5">
                    {[
                    { to: '/resources', label: 'Browse Resources' },
                      { to: '/discussions', label: 'Discussions' },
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

                <div>
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 rounded-full bg-gradient-to-b from-amber-400 to-orange-500" />
                    Platform
                  </h3>
                  <div className="space-y-3">
                    {[
                      { icon: BookOpen, label: 'Verified Resources', color: 'text-teal-400' },
                      { icon: Users, label: 'Active Community', color: 'text-emerald-400' },
                      { icon: Award, label: 'Gamified Learning', color: 'text-amber-400' },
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

              <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-gray-600 text-xs flex items-center gap-1.5">
                  © 2024 UniLearn Hub+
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