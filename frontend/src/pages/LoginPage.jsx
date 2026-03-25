import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookMarked, Eye, EyeOff, Shield, GraduationCap, Lock, AlertTriangle } from 'lucide-react';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'admin' ? 'admin' : 'student');
  const [form, setForm] = useState({ email: '', password: '' });
  const [adminForm, setAdminForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [showAdminPw, setShowAdminPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      if (data.user.role === 'admin') { toast.error('Please use the Admin Login tab.'); setLoading(false); return; }
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(adminForm.email, adminForm.password);
      if (data.user.role !== 'admin') { toast.error('Access denied. No admin privileges.'); setLoading(false); return; }
      toast.success(`Admin access granted. Welcome, ${data.user.name.split(' ')[0]}!`);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid admin credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[88vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-4">

        {/* Tab switcher */}
        <div className="flex rounded-2xl overflow-hidden border border-green-200 bg-green-50 p-1 gap-1">
          <button onClick={() => setTab('student')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
              ${tab === 'student' ? 'bg-teal-600 text-white shadow-sm' : 'text-green-700 hover:text-green-900'}`}>
            <GraduationCap size={16} /> Student Login
          </button>
          <button onClick={() => setTab('admin')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
              ${tab === 'admin' ? 'bg-amber-500 text-white shadow-sm' : 'text-green-700 hover:text-green-900'}`}>
            <Shield size={16} /> Admin Login
          </button>
        </div>

        {/* Student Login */}
        {tab === 'student' && (
          <div className="card p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-teal-600 rounded-2xl flex items-center justify-center mx-auto">
                <BookMarked size={26} className="text-white" />
              </div>
              <h1 className="text-2xl font-display font-bold text-green-900">Welcome Back</h1>
              <p className="text-green-600 text-sm">Sign in to your student account</p>
            </div>
            <form onSubmit={handleStudentLogin} className="space-y-4">
              <div>
                <label className="block text-green-800 text-sm font-medium mb-1.5">Email Address</label>
                <input type="email" className="input" placeholder="you@university.edu" required
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-green-800 text-sm font-medium mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" required
                    value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 hover:text-green-600">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-medium">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
            <p className="text-center text-green-600 text-sm">
              No account? <Link to="/register" className="text-teal-600 hover:text-teal-700 font-medium">Create one free</Link>
            </p>
            <div className="border-t border-green-100 pt-4 space-y-2">
              <p className="text-center text-xs text-green-500 font-medium uppercase tracking-wide">Demo Credentials</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Alice', email: 'alice@student.com', pw: 'pass1234' },
                  { label: 'Bob',   email: 'bob@student.com',   pw: 'pass1234' },
                ].map(({ label, email, pw }) => (
                  <button key={label} type="button" onClick={() => setForm({ email, password: pw })}
                    className="p-2.5 rounded-xl bg-green-50 border border-green-200 text-left hover:bg-green-100 transition-all">
                    <p className="text-green-800 text-xs font-medium">{label}</p>
                    <p className="text-green-500 text-xs font-mono mt-0.5 truncate">{email}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Admin Login */}
        {tab === 'admin' && (
          <div className="card border-amber-200 p-8 space-y-6 bg-amber-50/30">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center mx-auto">
                <Shield size={26} className="text-white" />
              </div>
              <h1 className="text-2xl font-display font-bold text-green-900">Admin Access</h1>
              <p className="text-green-600 text-sm">Restricted to authorised administrators only</p>
            </div>
            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <p className="text-amber-700 text-xs leading-relaxed">
                This portal is for platform administrators only. Unauthorised access attempts are logged.
              </p>
            </div>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-green-800 text-sm font-medium mb-1.5">Admin Email</label>
                <input type="email" className="input border-amber-200 focus:border-amber-400" placeholder="admin@unilearn.com" required
                  value={adminForm.email} onChange={e => setAdminForm({ ...adminForm, email: e.target.value })} />
              </div>
              <div>
                <label className="block text-green-800 text-sm font-medium mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-400" />
                  <input type={showAdminPw ? 'text' : 'password'} className="input pl-9 pr-10 border-amber-200 focus:border-amber-400"
                    placeholder="••••••••" required
                    value={adminForm.password} onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} />
                  <button type="button" onClick={() => setShowAdminPw(!showAdminPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 hover:text-green-600">
                    {showAdminPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 text-base font-medium rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition-all active:scale-95">
                {loading ? 'Verifying...' : 'Access Admin Panel'}
              </button>
            </form>
            <div className="border-t border-amber-100 pt-4 space-y-2">
              <p className="text-center text-xs text-amber-600 font-medium uppercase tracking-wide">Demo Admin Account</p>
              <button type="button" onClick={() => setAdminForm({ email: 'admin@unilearn.com', password: 'admin123' })}
                className="w-full p-3 rounded-xl bg-white border border-amber-200 text-left hover:bg-amber-50 transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-700 text-xs font-medium">Platform Administrator</p>
                    <p className="text-amber-500 text-xs font-mono mt-0.5">admin@unilearn.com · admin123</p>
                  </div>
                  <span className="badge bg-amber-100 text-amber-700 text-xs">Click to fill</span>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
