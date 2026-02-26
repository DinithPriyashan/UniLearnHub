import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookMarked, Eye, EyeOff, Shield, GraduationCap, Lock, AlertTriangle } from 'lucide-react';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'admin' ? 'admin' : 'student');
  const [form, setForm] = useState({ email: '', password: '' });
  const [adminForm, setAdminForm] = useState({ email: '', password: '', adminKey: '' });
  const [showPw, setShowPw] = useState(false);
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Student login
  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      if (data.user.role === 'admin') {
        toast.error('Please use the Admin Login tab.');
        return;
      }
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  // Admin login
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(adminForm.email, adminForm.password);
      if (data.user.role !== 'admin') {
        toast.error('Access denied. This account does not have admin privileges.');
        return;
      }
      toast.success(`Admin access granted. Welcome, ${data.user.name.split(' ')[0]}!`);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[88vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-4">

        {/* Tab Switcher */}
        <div className="flex rounded-2xl overflow-hidden border border-ink-800 bg-ink-950/60 p-1 gap-1">
          <button
            onClick={() => setTab('student')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              tab === 'student'
                ? 'bg-ink-500 text-white shadow-lg shadow-ink-500/20'
                : 'text-ink-400 hover:text-ink-200'
            }`}
          >
            <GraduationCap size={16} />
            Student Login
          </button>
          <button
            onClick={() => setTab('admin')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              tab === 'admin'
                ? 'bg-amber-500 text-ink-950 shadow-lg shadow-amber-500/20'
                : 'text-ink-400 hover:text-ink-200'
            }`}
          >
            <Shield size={16} />
            Admin Login
          </button>
        </div>

        {/* ── STUDENT LOGIN ── */}
        {tab === 'student' && (
          <div className="card p-8 space-y-6 animate-fade-up">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-ink-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-ink-500/30">
                <BookMarked size={26} className="text-white" />
              </div>
              <h1 className="text-2xl font-display font-bold text-ink-100">Welcome Back</h1>
              <p className="text-ink-500 text-sm">Sign in to your student account</p>
            </div>

            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label className="block text-ink-300 text-sm font-medium mb-1.5">Email Address</label>
                <input
                  type="email" className="input" placeholder="you@university.edu" required
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-ink-300 text-sm font-medium mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" required
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300 transition-colors">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-medium">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-ink-500 text-sm">
              No account?{' '}
              <Link to="/register" className="text-ink-300 hover:text-ink-100 font-medium">Create one free</Link>
            </p>

            {/* Demo credentials */}
            <div className="border-t border-ink-800 pt-4 space-y-2">
              <p className="text-center text-xs text-ink-600 font-medium uppercase tracking-wide">Demo Credentials</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Alice', email: 'alice@student.com', pw: 'pass1234' },
                  { label: 'Bob', email: 'bob@student.com', pw: 'pass1234' },
                ].map(({ label, email, pw }) => (
                  <button key={label} type="button"
                    onClick={() => setForm({ email, password: pw })}
                    className="p-2.5 rounded-xl bg-ink-800/50 border border-ink-700 text-left hover:bg-ink-800 hover:border-ink-600 transition-all">
                    <p className="text-ink-300 text-xs font-medium">{label}</p>
                    <p className="text-ink-600 text-xs font-mono mt-0.5 truncate">{email}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ADMIN LOGIN ── */}
        {tab === 'admin' && (
          <div className="card border-amber-500/20 p-8 space-y-6 animate-fade-up" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.04) 0%, transparent 60%), rgba(8,14,40,0.6)' }}>
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                <Shield size={26} className="text-ink-950" />
              </div>
              <h1 className="text-2xl font-display font-bold text-ink-100">Admin Access</h1>
              <p className="text-ink-500 text-sm">Restricted to authorized administrators only</p>
            </div>

            {/* Warning Banner */}
            <div className="flex items-start gap-3 p-3 bg-amber-500/8 border border-amber-500/25 rounded-xl">
              <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-400/80 text-xs leading-relaxed">
                This portal is for platform administrators only. Unauthorized access attempts are logged and monitored.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-ink-300 text-sm font-medium mb-1.5">Admin Email</label>
                <input
                  type="email" className="input border-amber-500/20 focus:border-amber-500/60"
                  placeholder="admin@unilearn.com" required
                  value={adminForm.email} onChange={e => setAdminForm({ ...adminForm, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-ink-300 text-sm font-medium mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                  <input
                    type={showAdminPw ? 'text' : 'password'}
                    className="input pl-9 pr-10 border-amber-500/20 focus:border-amber-500/60"
                    placeholder="••••••••" required
                    value={adminForm.password} onChange={e => setAdminForm({ ...adminForm, password: e.target.value })}
                  />
                  <button type="button" onClick={() => setShowAdminPw(!showAdminPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300 transition-colors">
                    {showAdminPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full py-3 text-base font-medium rounded-xl transition-all duration-200 active:scale-95 shadow-lg shadow-amber-500/20 text-ink-950"
                style={{ background: loading ? '#92400e' : 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                {loading ? 'Verifying...' : 'Access Admin Panel'}
              </button>
            </form>

            {/* Admin Demo */}
            <div className="border-t border-amber-500/15 pt-4 space-y-2">
              <p className="text-center text-xs text-ink-600 font-medium uppercase tracking-wide">Demo Admin Account</p>
              <button type="button"
                onClick={() => setAdminForm({ email: 'admin@unilearn.com', password: 'admin123', adminKey: '' })}
                className="w-full p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-left hover:bg-amber-500/10 hover:border-amber-500/30 transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-400 text-xs font-medium">Platform Administrator</p>
                    <p className="text-ink-500 text-xs font-mono mt-0.5">admin@unilearn.com · admin123</p>
                  </div>
                  <span className="badge bg-amber-500/10 text-amber-400 text-xs">Click to fill</span>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
