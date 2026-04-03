import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BookMarked, Eye, EyeOff, Shield, GraduationCap, Lock,
  AlertTriangle, Sparkles, ArrowRight, CheckCircle, Star,
  Zap, Users, BookOpen, Award, Mail, KeyRound, Loader
} from 'lucide-react';

// ─── FadeIn ───────────────────────────────────────────────────────────────────

function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Floating Features ────────────────────────────────────────────────────────

function FloatingFeature({ icon: Icon, text, className = '', delay = 0 }) {
  return (
    <div
      className={`hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl
        bg-white/70 backdrop-blur border border-green-100 shadow-lg
        shadow-green-900/5 ${className}`}
      style={{
        animation: `float ${6 + delay * 0.5}s ease-in-out ${delay}s infinite`,
      }}
    >
      <Icon size={15} className="text-teal-600" />
      <span className="text-xs font-medium text-green-700">{text}</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(
    searchParams.get('tab') === 'admin' ? 'admin' : 'student'
  );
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
      if (data.user.role === 'admin') {
        toast.error('Please use the Admin Login tab.');
        setLoading(false);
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

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(adminForm.email, adminForm.password);
      if (data.user.role !== 'admin') {
        toast.error('Access denied. No admin privileges.');
        setLoading(false);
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
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes pulse-soft {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
        .animate-pulse-soft { animation: pulse-soft 3s ease-in-out infinite; }
      `}</style>

      <div className="min-h-screen relative overflow-hidden">

        {/* ── Background ── */}
        <div className="absolute inset-0 -z-10">
          {/* Gradient base */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-teal-50" />

          {/* Dot grid */}
          <div className="absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage: 'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Decorative blobs */}
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-teal-200/25
            rounded-full blur-3xl animate-pulse-soft" />
          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-emerald-200/25
            rounded-full blur-3xl animate-pulse-soft"
            style={{ animationDelay: '1.5s' }}
          />
          <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-amber-100/20
            rounded-full blur-3xl animate-pulse-soft"
            style={{ animationDelay: '3s' }}
          />
        </div>

        {/* ── Floating Feature Cards ── */}
        <FloatingFeature
          icon={BookOpen}
          text="1000+ Resources"
          className="absolute top-20 left-[8%]"
          delay={0}
        />
        <FloatingFeature
          icon={Users}
          text="Active Community"
          className="absolute top-32 right-[6%]"
          delay={1}
        />
        <FloatingFeature
          icon={Award}
          text="Earn Points"
          className="absolute bottom-32 left-[5%]"
          delay={0.5}
        />
        <FloatingFeature
          icon={Star}
          text="Trusted Content"
          className="absolute bottom-20 right-[8%]"
          delay={1.5}
        />

        {/* ── Main Content ── */}
        <div className="relative flex items-center justify-center min-h-screen px-4 py-12">
          <div className="w-full max-w-md space-y-5">

            {/* ── Brand Header ── */}
            <FadeIn>
              <div className="text-center mb-2">
                <Link to="/" className="inline-flex items-center gap-2 group">
                  <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600
                    rounded-xl flex items-center justify-center shadow-md shadow-teal-500/20
                    group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
                    <BookMarked size={20} className="text-white" />
                  </div>
                  <span className="text-xl font-display font-extrabold text-green-900">
                    Uni<span className="text-teal-600">Learn</span>
                  </span>
                </Link>
              </div>
            </FadeIn>

            {/* ── Tab Switcher ── */}
            <FadeIn delay={50}>
              <div className="relative bg-white/70 backdrop-blur rounded-2xl border
                border-green-200 p-1.5 flex gap-1.5 shadow-sm">
                {/* Sliding background indicator */}
                <div
                  className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-xl
                    transition-all duration-300 ease-out ${
                      tab === 'student'
                        ? 'left-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 shadow-lg shadow-teal-500/25'
                        : 'left-[calc(50%+3px)] bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25'
                    }`}
                />

                <button
                  onClick={() => setTab('student')}
                  className={`relative flex-1 flex items-center justify-center gap-2
                    py-3 rounded-xl text-sm font-semibold transition-all duration-300 z-10 ${
                      tab === 'student' ? 'text-white' : 'text-green-600 hover:text-green-800'
                    }`}
                >
                  <GraduationCap size={17} />
                  Student Login
                </button>

                <button
                  onClick={() => setTab('admin')}
                  className={`relative flex-1 flex items-center justify-center gap-2
                    py-3 rounded-xl text-sm font-semibold transition-all duration-300 z-10 ${
                      tab === 'admin' ? 'text-white' : 'text-green-600 hover:text-green-800'
                    }`}
                >
                  <Shield size={17} />
                  Admin Login
                </button>
              </div>
            </FadeIn>

            {/* ═══════════ STUDENT LOGIN ═══════════ */}
            {tab === 'student' && (
              <FadeIn delay={100}>
                <div className="bg-white/80 backdrop-blur rounded-3xl border border-green-100
                  shadow-xl shadow-green-900/5 overflow-hidden">

                  {/* Gradient accent strip */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-emerald-500
                    to-green-500" />

                  <div className="p-8 space-y-7">
                    {/* Header */}
                    <div className="text-center space-y-3">
                      <div className="relative w-16 h-16 mx-auto">
                        <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-emerald-600
                          rounded-2xl flex items-center justify-center shadow-xl
                          shadow-teal-500/25 rotate-3 hover:rotate-0 transition-transform
                          duration-300">
                          <GraduationCap size={30} className="text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-400
                          rounded-full flex items-center justify-center shadow-sm">
                          <Sparkles size={10} className="text-white" />
                        </div>
                      </div>
                      <div>
                        <h1 className="text-2xl font-display font-extrabold text-green-900">
                          Welcome Back
                        </h1>
                        <p className="text-green-600 text-sm mt-1">
                          Sign in to access your learning resources
                        </p>
                      </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleStudentLogin} className="space-y-5">
                      <div>
                        <label className="flex items-center gap-1.5 text-green-800 text-xs
                          font-semibold mb-2">
                          <Mail size={13} className="text-green-500" />
                          Email Address
                        </label>
                        <input
                          type="email"
                          className="w-full py-3 px-4 text-sm rounded-xl border-2
                            border-green-200 bg-green-50/30 text-green-800
                            placeholder-green-400 focus:border-teal-400 focus:bg-white
                            focus:outline-none focus:ring-4 focus:ring-teal-500/10
                            transition-all duration-200"
                          placeholder="you@university.edu"
                          required
                          value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="flex items-center gap-1.5 text-green-800 text-xs
                          font-semibold mb-2">
                          <KeyRound size={13} className="text-green-500" />
                          Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPw ? 'text' : 'password'}
                            className="w-full py-3 px-4 pr-12 text-sm rounded-xl border-2
                              border-green-200 bg-green-50/30 text-green-800
                              placeholder-green-400 focus:border-teal-400 focus:bg-white
                              focus:outline-none focus:ring-4 focus:ring-teal-500/10
                              transition-all duration-200"
                            placeholder="••••••••"
                            required
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPw(!showPw)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8
                              rounded-lg flex items-center justify-center text-green-400
                              hover:text-green-600 hover:bg-green-50 transition-all duration-200"
                          >
                            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={loading}
                        className={`group relative w-full py-3.5 rounded-xl text-base
                          font-bold flex items-center justify-center gap-2.5
                          transition-all duration-300 overflow-hidden ${
                            loading
                              ? 'bg-green-200 text-green-500 cursor-not-allowed'
                              : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-500/25 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5'
                          }`}
                      >
                        {!loading && (
                          <div className="absolute inset-0"
                            style={{
                              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                              backgroundSize: '200% 100%',
                              animation: 'shimmer 3s infinite',
                            }}
                          />
                        )}
                        {loading ? (
                          <>
                            <Loader size={18} className="animate-spin" />
                            Signing in...
                          </>
                        ) : (
                          <>
                            Sign In
                            <ArrowRight size={16}
                              className="group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </button>
                    </form>

                    {/* Register link */}
                    <p className="text-center text-green-600 text-sm">
                      Don't have an account?{' '}
                      <Link to="/register"
                        className="text-teal-600 hover:text-teal-700 font-semibold
                          underline underline-offset-2 decoration-teal-300
                          hover:decoration-teal-500 transition-colors">
                        Create one free
                      </Link>
                    </p>

                    {/* Demo Credentials */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-green-100" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-white px-3 text-[10px] text-green-500
                          font-semibold uppercase tracking-widest">
                          Demo Accounts
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        {
                          label: 'Alice',
                          role: 'Year 3 · Computing',
                          email: 'alice@student.com',
                          pw: 'pass1234',
                          gradient: 'from-teal-400 to-emerald-500',
                        },
                        {
                          label: 'Bob',
                          role: 'Year 2 · Engineering',
                          email: 'bob@student.com',
                          pw: 'pass1234',
                          gradient: 'from-cyan-400 to-teal-500',
                        },
                      ].map(({ label, role, email, pw, gradient }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setForm({ email, password: pw })}
                          className="group p-4 rounded-xl bg-white border-2 border-green-100
                            text-left hover:border-teal-300 hover:bg-teal-50/30
                            hover:-translate-y-0.5 hover:shadow-md
                            transition-all duration-300"
                        >
                          <div className="flex items-center gap-2.5 mb-2">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient}
                              flex items-center justify-center text-white text-xs font-bold
                              shadow-sm`}>
                              {label[0]}
                            </div>
                            <div>
                              <p className="text-green-900 text-sm font-bold">{label}</p>
                              <p className="text-green-500 text-[10px]">{role}</p>
                            </div>
                          </div>
                          <p className="text-green-400 text-[10px] font-mono truncate
                            group-hover:text-teal-500 transition-colors">
                            {email}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </FadeIn>
            )}

            {/* ═══════════ ADMIN LOGIN ═══════════ */}
            {tab === 'admin' && (
              <FadeIn delay={100}>
                <div className="bg-white/80 backdrop-blur rounded-3xl border border-amber-200
                  shadow-xl shadow-amber-900/5 overflow-hidden">

                  {/* Amber accent strip */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-500
                    to-amber-500" />

                  <div className="p-8 space-y-7">
                    {/* Header */}
                    <div className="text-center space-y-3">
                      <div className="relative w-16 h-16 mx-auto">
                        <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500
                          rounded-2xl flex items-center justify-center shadow-xl
                          shadow-amber-500/25 -rotate-3 hover:rotate-0
                          transition-transform duration-300">
                          <Shield size={30} className="text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-rose-400
                          rounded-full flex items-center justify-center shadow-sm">
                          <Lock size={10} className="text-white" />
                        </div>
                      </div>
                      <div>
                        <h1 className="text-2xl font-display font-extrabold text-green-900">
                          Admin Access
                        </h1>
                        <p className="text-green-600 text-sm mt-1">
                          Restricted to authorised administrators
                        </p>
                      </div>
                    </div>

                    {/* Warning */}
                    <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl
                      bg-amber-50 border border-amber-200">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center
                        justify-center shrink-0">
                        <AlertTriangle size={15} className="text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-amber-800">
                          Restricted Area
                        </p>
                        <p className="text-amber-700 text-[11px] leading-relaxed mt-0.5">
                          This portal is for platform administrators only.
                          Unauthorised access attempts are logged and monitored.
                        </p>
                      </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleAdminLogin} className="space-y-5">
                      <div>
                        <label className="flex items-center gap-1.5 text-green-800 text-xs
                          font-semibold mb-2">
                          <Mail size={13} className="text-amber-500" />
                          Admin Email
                        </label>
                        <input
                          type="email"
                          className="w-full py-3 px-4 text-sm rounded-xl border-2
                            border-amber-200 bg-amber-50/30 text-green-800
                            placeholder-amber-400 focus:border-amber-400 focus:bg-white
                            focus:outline-none focus:ring-4 focus:ring-amber-500/10
                            transition-all duration-200"
                          placeholder="admin@unilearn.com"
                          required
                          value={adminForm.email}
                          onChange={e => setAdminForm({ ...adminForm, email: e.target.value })}
                        />
                      </div>

                      <div>
                        <label className="flex items-center gap-1.5 text-green-800 text-xs
                          font-semibold mb-2">
                          <KeyRound size={13} className="text-amber-500" />
                          Password
                        </label>
                        <div className="relative">
                          <Lock size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2
                              text-amber-400" />
                          <input
                            type={showAdminPw ? 'text' : 'password'}
                            className="w-full py-3 pl-10 pr-12 text-sm rounded-xl border-2
                              border-amber-200 bg-amber-50/30 text-green-800
                              placeholder-amber-400 focus:border-amber-400 focus:bg-white
                              focus:outline-none focus:ring-4 focus:ring-amber-500/10
                              transition-all duration-200"
                            placeholder="••••••••"
                            required
                            value={adminForm.password}
                            onChange={e => setAdminForm({ ...adminForm, password: e.target.value })}
                          />
                          <button
                            type="button"
                            onClick={() => setShowAdminPw(!showAdminPw)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8
                              rounded-lg flex items-center justify-center text-amber-400
                              hover:text-amber-600 hover:bg-amber-50 transition-all duration-200"
                          >
                            {showAdminPw ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={loading}
                        className={`group relative w-full py-3.5 rounded-xl text-base
                          font-bold flex items-center justify-center gap-2.5
                          transition-all duration-300 overflow-hidden ${
                            loading
                              ? 'bg-amber-200 text-amber-500 cursor-not-allowed'
                              : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-xl hover:shadow-amber-500/30 hover:-translate-y-0.5'
                          }`}
                      >
                        {!loading && (
                          <div className="absolute inset-0"
                            style={{
                              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
                              backgroundSize: '200% 100%',
                              animation: 'shimmer 3s infinite',
                            }}
                          />
                        )}
                        {loading ? (
                          <>
                            <Loader size={18} className="animate-spin" />
                            Verifying...
                          </>
                        ) : (
                          <>
                            <Shield size={16} />
                            Access Admin Panel
                            <ArrowRight size={16}
                              className="group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </button>
                    </form>

                    {/* Demo Admin */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-amber-100" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-white px-3 text-[10px] text-amber-500
                          font-semibold uppercase tracking-widest">
                          Demo Admin
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAdminForm({
                        email: 'admin@unilearn.com',
                        password: 'admin123'
                      })}
                      className="group w-full p-4 rounded-xl bg-white border-2
                        border-amber-100 text-left hover:border-amber-300
                        hover:bg-amber-50/30 hover:-translate-y-0.5 hover:shadow-md
                        transition-all duration-300"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br
                          from-amber-400 to-orange-500 flex items-center justify-center
                          text-white font-bold shadow-md shadow-amber-500/20">
                          <Shield size={18} />
                        </div>
                        <div className="flex-1">
                          <p className="text-green-900 text-sm font-bold">
                            Platform Administrator
                          </p>
                          <p className="text-amber-500 text-xs font-mono mt-0.5">
                            admin@unilearn.com
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-amber-600 bg-amber-50
                          px-3 py-1.5 rounded-lg border border-amber-200
                          group-hover:bg-amber-100 transition-colors">
                          Click to fill
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </FadeIn>
            )}

            {/* ── Bottom Features ── */}
            <FadeIn delay={200}>
              <div className="flex items-center justify-center gap-6 pt-2">
                {[
                  { icon: Shield, text: 'SSL Secured' },
                  { icon: CheckCircle, text: 'Trusted Platform' },
                  { icon: Zap, text: 'Fast Access' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text}
                    className="flex items-center gap-1.5 text-[11px] text-green-500
                      font-medium">
                    <Icon size={12} className="text-green-400" />
                    {text}
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </>
  );
}