import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import {
  BookOpen, Search, MessageSquare, Upload, ShoppingCart,
  Shield, Trophy, Bell, Menu, X, LogOut, Home, BookMarked, Lock
} from 'lucide-react';

export default function Layout() {
  const { user, logout, cart } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/resources', label: 'Resources', icon: BookOpen },
    { to: '/questions', label: 'Q&A', icon: MessageSquare },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen mesh-bg flex flex-col">
      {/* Admin Banner */}
      {user?.role === 'admin' && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-amber-400">
            <Shield size={12} />
            <span className="font-medium">Admin Mode Active</span>
            <span className="text-amber-500/60 hidden sm:inline">— You have full platform access</span>
          </div>
          <Link to="/admin" className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 font-medium transition-all">
            Open Admin Panel →
          </Link>
        </div>
      )}

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-ink-950/80 backdrop-blur-md border-b border-ink-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 bg-ink-500 rounded-lg flex items-center justify-center">
              <BookMarked size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-lg text-ink-100 hidden sm:block">UniLearn<span className="text-ink-400"> Hub+</span></span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${isActive(to) ? 'bg-ink-800 text-ink-100' : 'text-ink-400 hover:text-ink-200 hover:bg-ink-900'}`}>
                <Icon size={15} />{label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/upload" className="hidden md:flex btn-primary text-sm py-2 items-center gap-1.5">
                  <Upload size={14} /> Upload
                </Link>
                <Link to="/cart" className="relative p-2 btn-ghost rounded-xl">
                  <ShoppingCart size={18} />
                  {cart.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-ink-500 text-white text-xs rounded-full flex items-center justify-center">{cart.length}</span>}
                </Link>
                <button className="p-2 btn-ghost rounded-xl relative">
                  <Bell size={18} />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full" />
                </button>
                <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-ink-800 transition-all">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${user.role === 'admin' ? 'bg-amber-500 text-ink-950' : 'bg-ink-600 text-ink-100'}`}>
                    {user.role === 'admin' ? <Shield size={14} /> : user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden md:block text-sm text-ink-300 font-medium">{user.name?.split(' ')[0]}</span>
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin"
                    className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm text-ink-950 transition-all"
                    style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                    <Shield size={13} /> Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="hidden md:flex p-2 btn-ghost rounded-xl text-rose-400 hover:text-rose-300">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link to="/login?tab=admin"
                  className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-amber-400/70 hover:text-amber-400 border border-amber-500/20 hover:border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10 transition-all">
                  <Lock size={11} /> Admin
                </Link>
                <Link to="/login" className="btn-secondary text-sm py-2">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2">Sign Up</Link>
              </div>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 btn-ghost rounded-lg">
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-ink-800/50 bg-ink-950/95 px-4 py-3 space-y-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive(to) ? 'bg-ink-800 text-ink-100' : 'text-ink-400'}`}>
                <Icon size={16} /> {label}
              </Link>
            ))}
            {user && <Link to="/upload" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-400"><Upload size={16} /> Upload</Link>}
            {user?.role === 'admin' && <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400 bg-amber-500/10"><Shield size={16} /> Admin Panel</Link>}
            {!user && <Link to="/login?tab=admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400"><Lock size={16} /> Admin Login</Link>}
            {user && <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 w-full"><LogOut size={16} /> Logout</button>}
          </div>
        )}
      </nav>

      <main className="flex-1"><Outlet /></main>

      <footer className="border-t border-ink-800/40 py-6 px-6 text-center text-ink-500 text-sm">
        © 2024 UniLearn Hub+ · Smart Notes, Past Papers & Verified Q&A Platform
      </footer>
    </div>
  );
}
