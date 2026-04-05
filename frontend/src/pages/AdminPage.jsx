import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Shield, Users, BookOpen, MessageSquare, CheckCircle,
  XCircle, BarChart2, Star, Trash2, Sparkles, TrendingUp,
  DollarSign, Clock, FileText, AlertTriangle, UserCheck,
  UserX, ChevronRight, Eye, Download, Lock, Tag, Activity
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

// ─── Constants ────────────────────────────────────────────────────────────────

const COLORS = ['#0d9488', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const ttStyle = {
  background: '#fff',
  border: '1px solid #d1fae5',
  color: '#065f46',
  fontSize: 12,
  borderRadius: 12,
  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
  padding: '8px 12px',
};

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

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({ end, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const target = parseInt(end) || 0;
          const duration = 1500;
          const startTime = performance.now();
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  return (
    <span ref={ref}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}

// ─── Skeleton Loader ──────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-green-100 p-6 space-y-4 animate-pulse">
      <div className="flex justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-5 w-3/4 bg-green-50 rounded-lg" />
          <div className="h-4 w-1/2 bg-green-50 rounded-lg" />
          <div className="h-3 w-1/3 bg-green-50 rounded-lg" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-20 bg-green-50 rounded-lg" />
          <div className="h-8 w-20 bg-green-50 rounded-lg" />
        </div>
      </div>
      <div className="h-3 w-2/3 bg-green-50 rounded-lg" />
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="text-center py-16 space-y-4">
      <div className="w-20 h-20 mx-auto rounded-2xl bg-green-50 border border-green-100
        flex items-center justify-center">
        <Icon size={36} className="text-green-300" />
      </div>
      <h3 className="text-xl font-display font-bold text-green-800">{title}</h3>
      <p className="text-green-500 text-sm max-w-sm mx-auto">{description}</p>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, gradient, from, to, delay = 0, prefix = '', isString = false }) {
  return (
    <FadeIn delay={delay}>
      <div className="group relative bg-white rounded-2xl border border-green-100
        p-6 shadow-sm hover:shadow-lg hover:-translate-y-1
        transition-all duration-300 overflow-hidden">
        {/* Hover accent */}
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${from} ${to}
          scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />

        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-500 text-xs font-medium mb-1">{label}</p>
            <p className="text-3xl font-display font-extrabold text-green-900">
              {isString ? value : <AnimatedCounter end={value || 0} prefix={prefix} />}
            </p>
          </div>
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${from} ${to}
            flex items-center justify-center shadow-md`}>
            <Icon size={22} className="text-white" />
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const [tab, setTab]                           = useState('dashboard');
  const [analytics, setAnalytics]               = useState(null);
  const [pendingResources, setPendingResources] = useState([]);
  const [reportedQuestions, setReportedQuestions] = useState([]);
  const [users, setUsers]                       = useState([]);
  const [loading, setLoading]                   = useState(false);
  const [searchUser, setSearchUser]             = useState('');

  useEffect(() => {
    setLoading(true);
    if (tab === 'dashboard') {
      axios.get('/api/analytics/admin')
        .then(res => setAnalytics(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'resources') {
      axios.get('/api/admin/resources/pending')
        .then(res => setPendingResources(res.data.resources))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'questions') {
      axios.get('/api/admin/questions/reported')
        .then(res => setReportedQuestions(res.data.questions))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'users') {
      axios.get('/api/admin/users')
        .then(res => setUsers(res.data.users))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab]);

  const updateResourceStatus = async (id, status) => {
    try {
      await axios.put(`/api/admin/resources/${id}/status`, { status });
      setPendingResources(p => p.filter(r => r._id !== id));
      toast.success(`Resource ${status}!`);
    } catch { toast.error('Action failed'); }
  };

  const verifyResource = async (id) => {
    try {
      await axios.put(`/api/admin/resources/${id}/verify`);
      toast.success('Resource verified!');
    } catch { toast.error('Verification failed'); }
  };

  const deleteResource = async (id) => {
    if (!window.confirm('Delete this resource permanently?')) return;
    try {
      await axios.delete(`/api/admin/resources/${id}`);
      setPendingResources(p => p.filter(r => r._id !== id));
      toast.success('Resource deleted');
    } catch { toast.error('Delete failed'); }
  };

  const moderateQuestion = async (id, status) => {
    try {
      await axios.put(`/api/admin/questions/${id}/status`, { status });
      setReportedQuestions(p => p.filter(q => q._id !== id));
      toast.success(`Question ${status}!`);
    } catch { toast.error('Action failed'); }
  };

  const toggleUser = async (id) => {
    try {
      const res = await axios.put(`/api/admin/users/${id}/toggle`);
      setUsers(p => p.map(u => u._id === id ? res.data.user : u));
      toast.success('User status updated');
    } catch { toast.error('Action failed'); }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchUser.toLowerCase())
  );

  const tabs = [
    { id: 'dashboard', label: 'Dashboard',         icon: BarChart2,      count: null },
    { id: 'resources', label: 'Pending Resources', icon: BookOpen,       count: pendingResources.length || null },
    { id: 'questions', label: 'Reported Q&A',      icon: MessageSquare,  count: reportedQuestions.length || null },
    { id: 'users',     label: 'Users',             icon: Users,          count: users.length || null },
  ];

  const revenue = analytics?.revenue?.find(r => r._id === 'success')?.total || 0;

  return (
    <>
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slideDown 0.3s ease-out; }
      `}</style>

      <div className="min-h-screen">

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-amber-50/60 via-green-50/40 to-white border-b border-green-100">
          <div className="absolute inset-0 -z-10 opacity-15"
            style={{
              backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-teal-200/20 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
            <FadeIn>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500
                    flex items-center justify-center shadow-lg shadow-amber-500/20">
                    <Shield size={26} className="text-white" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full
                      bg-amber-100/70 text-amber-700 text-xs font-medium mb-1">
                      <Sparkles size={11} className="text-amber-500" />
                      Administration
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-green-900 tracking-tight">
                      Admin Panel
                    </h1>
                    <p className="text-green-600 text-sm mt-1">
                      Manage resources, users and platform integrity
                    </p>
                  </div>
                </div>

                {/* Live indicator */}
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70
                  backdrop-blur border border-green-200 shadow-sm">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-medium text-green-700">System Online</span>
                </div>
              </div>
            </FadeIn>

            {/* ── Tabs ── */}
            <FadeIn delay={100}>
              <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1 mt-8
                scrollbar-thin scrollbar-thumb-green-200 scrollbar-track-transparent">
                {tabs.map(({ id, label, icon: Icon, count }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`group relative flex items-center gap-2.5 px-5 py-3
                      rounded-xl text-sm font-semibold whitespace-nowrap
                      transition-all duration-300 border-2 ${
                        tab === id
                          ? 'bg-gradient-to-r from-teal-600 to-emerald-600 border-transparent text-white shadow-lg shadow-teal-500/20'
                          : 'bg-white/70 border-transparent text-green-600 hover:text-green-800 hover:bg-white hover:border-green-200 hover:shadow-sm'
                      }`}
                  >
                    <Icon size={16} />
                    {label}
                    {count > 0 && (
                      <span className={`w-5 h-5 rounded-full text-[10px] font-bold
                        flex items-center justify-center ${
                          tab === id
                            ? 'bg-white/20 text-white'
                            : 'bg-rose-100 text-rose-600'
                        }`}>
                        {count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

          {/* ═══════════ DASHBOARD ═══════════ */}
          {tab === 'dashboard' && (
            <>
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="bg-white rounded-2xl border border-green-100 p-6 animate-pulse">
                      <div className="h-4 w-20 bg-green-50 rounded mb-3" />
                      <div className="h-8 w-16 bg-green-50 rounded" />
                    </div>
                  ))}
                </div>
              ) : analytics && (
                <div className="space-y-8">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                    <StatCard
                      label="New Resources (7d)"
                      value={analytics.recentActivity?.resources}
                      icon={BookOpen}
                      from="from-teal-500" to="to-cyan-500"
                      delay={0}
                    />
                    <StatCard
                      label="New Questions (7d)"
                      value={analytics.recentActivity?.questions}
                      icon={MessageSquare}
                      from="from-emerald-500" to="to-green-500"
                      delay={80}
                    />
                    <StatCard
                      label="New Users (7d)"
                      value={analytics.recentActivity?.users}
                      icon={Users}
                      from="from-violet-500" to="to-purple-500"
                      delay={160}
                    />
                    <StatCard
                      label="Total Revenue"
                      value={`LKR ${revenue.toLocaleString()}`}
                      icon={DollarSign}
                      from="from-amber-500" to="to-orange-500"
                      delay={240}
                      isString
                    />
                  </div>

                  {/* Charts */}
                  <div className="grid md:grid-cols-2 gap-6">
                    {analytics.byType?.length > 0 && (
                      <FadeIn delay={100}>
                        <div className="bg-white rounded-2xl border border-green-100
                          shadow-sm hover:shadow-md transition-shadow duration-300
                          overflow-hidden">
                          <div className="px-6 py-5 border-b border-green-50
                            bg-gradient-to-r from-teal-50/50 to-transparent">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br
                                from-teal-500 to-cyan-600 flex items-center justify-center shadow-sm">
                                <BarChart2 size={16} className="text-white" />
                              </div>
                              <div>
                                <h3 className="font-display font-bold text-green-900 text-sm">
                                  Resources by Type
                                </h3>
                                <p className="text-green-500 text-xs">Distribution overview</p>
                              </div>
                            </div>
                          </div>
                          <div className="p-6">
                            <ResponsiveContainer width="100%" height={220}>
                              <BarChart
                                data={analytics.byType.map(t => ({
                                  name: t._id?.replace('_', ' ') || 'Other',
                                  count: t.count,
                                  downloads: t.downloads,
                                }))}
                              >
                                <XAxis
                                  dataKey="name"
                                  tick={{ fill: '#065f46', fontSize: 11 }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <YAxis
                                  tick={{ fill: '#065f46', fontSize: 11 }}
                                  axisLine={false}
                                  tickLine={false}
                                />
                                <Tooltip contentStyle={ttStyle} cursor={{ fill: 'rgba(13,148,136,0.05)' }} />
                                <Bar dataKey="count" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                                <defs>
                                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0d9488" />
                                    <stop offset="100%" stopColor="#10b981" />
                                  </linearGradient>
                                </defs>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </FadeIn>
                    )}

                    {analytics.users?.length > 0 && (
                      <FadeIn delay={200}>
                        <div className="bg-white rounded-2xl border border-green-100
                          shadow-sm hover:shadow-md transition-shadow duration-300
                          overflow-hidden">
                          <div className="px-6 py-5 border-b border-green-50
                            bg-gradient-to-r from-violet-50/50 to-transparent">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-br
                                from-violet-500 to-purple-600 flex items-center justify-center shadow-sm">
                                <Users size={16} className="text-white" />
                              </div>
                              <div>
                                <h3 className="font-display font-bold text-green-900 text-sm">
                                  Users by Role
                                </h3>
                                <p className="text-green-500 text-xs">Role distribution</p>
                              </div>
                            </div>
                          </div>
                          <div className="p-6">
                            <ResponsiveContainer width="100%" height={220}>
                              <PieChart>
                                <Pie
                                  data={analytics.users.map(u => ({
                                    name: u._id,
                                    value: u.count,
                                  }))}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={50}
                                  outerRadius={80}
                                  dataKey="value"
                                  label={({ name, value }) => `${name}: ${value}`}
                                  labelLine={{ stroke: '#d1fae5' }}
                                >
                                  {analytics.users.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip contentStyle={ttStyle} />
                              </PieChart>
                            </ResponsiveContainer>
                            {/* Legend */}
                            <div className="flex flex-wrap justify-center gap-3 mt-3">
                              {analytics.users.map((u, i) => (
                                <div key={u._id} className="flex items-center gap-1.5">
                                  <div
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                                  />
                                  <span className="text-xs text-green-600 font-medium capitalize">
                                    {u._id}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* ═══════════ PENDING RESOURCES ═══════════ */}
          {tab === 'resources' && (
            <div className="space-y-4">
              {/* Header */}
              <FadeIn>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-amber-500" />
                    <h2 className="font-display font-bold text-green-900">
                      Pending Approval
                    </h2>
                    {pendingResources.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100
                        text-amber-700 text-xs font-bold">
                        {pendingResources.length}
                      </span>
                    )}
                  </div>
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : pendingResources.length === 0 ? (
                <EmptyState
                  icon={CheckCircle}
                  title="All caught up!"
                  description="No pending resources to review. Everything has been processed."
                />
              ) : (
                <div className="space-y-4">
                  {pendingResources.map((r, idx) => (
                    <FadeIn key={r._id} delay={idx * 80}>
                      <div className="group bg-white rounded-2xl border border-green-100
                        shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                        {/* Type accent strip */}
                        <div className={`h-1 w-full bg-gradient-to-r ${
                          r.type === 'past_paper'
                            ? 'from-amber-400 to-orange-500'
                            : r.type === 'slide'
                            ? 'from-cyan-400 to-teal-500'
                            : 'from-emerald-400 to-green-500'
                        }`} />

                        <div className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            {/* Left: Resource info */}
                            <div className="flex-1 space-y-3">
                              <div className="flex items-start gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center
                                  justify-center shrink-0 ${
                                    r.type === 'past_paper'
                                      ? 'bg-amber-50 text-amber-600'
                                      : r.type === 'slide'
                                      ? 'bg-cyan-50 text-cyan-600'
                                      : 'bg-emerald-50 text-emerald-600'
                                  }`}>
                                  <FileText size={18} />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-display font-bold text-green-900
                                    leading-snug text-[15px]">
                                    {r.title}
                                  </h3>
                                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                    <span className="inline-flex items-center gap-1 text-xs
                                      font-medium px-2 py-0.5 rounded-md bg-teal-50
                                      text-teal-700 border border-teal-100">
                                      {r.module}
                                    </span>
                                    <span className="text-xs text-green-500">
                                      {r.faculty}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-green-300" />
                                    <span className="text-xs text-green-500">
                                      Year {r.year}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Meta info */}
                              <div className="flex flex-wrap items-center gap-3 pl-13">
                                <span className={`inline-flex items-center gap-1 text-xs
                                  font-medium px-2.5 py-1 rounded-lg ${
                                    r.type === 'past_paper'
                                      ? 'bg-amber-50 text-amber-600 border border-amber-200'
                                      : r.type === 'slide'
                                      ? 'bg-cyan-50 text-cyan-600 border border-cyan-200'
                                      : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                  }`}>
                                  {r.type?.replace('_', ' ')}
                                </span>

                                {r.isPremium ? (
                                  <span className="inline-flex items-center gap-1 text-xs
                                    font-medium px-2.5 py-1 rounded-lg bg-amber-50
                                    text-amber-600 border border-amber-200">
                                    <Lock size={10} /> LKR {r.price}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs
                                    font-medium px-2.5 py-1 rounded-lg bg-green-50
                                    text-green-600 border border-green-200">
                                    Free
                                  </span>
                                )}

                                {(r.reports?.length || 0) > 0 && (
                                  <span className="inline-flex items-center gap-1 text-xs
                                    font-medium px-2.5 py-1 rounded-lg bg-rose-50
                                    text-rose-600 border border-rose-200">
                                    <AlertTriangle size={10} /> {r.reports.length} reports
                                  </span>
                                )}

                                <span className="text-xs text-green-400">
                                  by {r.uploader?.name}
                                  <span className="text-green-300 ml-1">
                                    ({r.uploader?.email})
                                  </span>
                                </span>
                              </div>
                            </div>

                            {/* Right: Action buttons */}
                            <div className="flex flex-wrap gap-2 shrink-0">
                              <button
                                onClick={() => updateResourceStatus(r._id, 'approved')}
                                className="group/btn flex items-center gap-1.5 px-4 py-2.5
                                  rounded-xl bg-gradient-to-r from-emerald-500 to-green-600
                                  text-white text-xs font-semibold shadow-md
                                  shadow-emerald-500/20 hover:shadow-lg
                                  hover:shadow-emerald-500/30 hover:-translate-y-0.5
                                  transition-all duration-300"
                              >
                                <CheckCircle size={14} /> Approve
                              </button>

                              <button
                                onClick={() => updateResourceStatus(r._id, 'rejected')}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl
                                  bg-white border-2 border-rose-200 text-rose-600 text-xs
                                  font-semibold hover:bg-rose-50 hover:border-rose-300
                                  hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <XCircle size={14} /> Reject
                              </button>

                              <button
                                onClick={() => verifyResource(r._id)}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl
                                  bg-white border-2 border-amber-200 text-amber-600 text-xs
                                  font-semibold hover:bg-amber-50 hover:border-amber-300
                                  hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <Star size={14} /> Verify
                              </button>

                              <button
                                onClick={() => deleteResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl
                                  bg-white border-2 border-green-200 text-green-400 text-xs
                                  hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50
                                  transition-all duration-300"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ REPORTED QUESTIONS ═══════════ */}
          {tab === 'questions' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-rose-500" />
                  <h2 className="font-display font-bold text-green-900">
                    Reported Questions
                  </h2>
                  {reportedQuestions.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100
                      text-rose-700 text-xs font-bold">
                      {reportedQuestions.length}
                    </span>
                  )}
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : reportedQuestions.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="No reported questions"
                  description="The community is behaving well! No questions have been flagged."
                />
              ) : (
                <div className="space-y-4">
                  {reportedQuestions.map((q, idx) => (
                    <FadeIn key={q._id} delay={idx * 80}>
                      <div className="bg-white rounded-2xl border border-green-100
                        shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                        {/* Red accent strip */}
                        <div className="h-1 w-full bg-gradient-to-r from-rose-400 to-pink-500" />

                        <div className="p-6">
                          <div className="flex flex-col sm:flex-row sm:items-start
                            justify-between gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-rose-50
                                  flex items-center justify-center shrink-0">
                                  <MessageSquare size={18} className="text-rose-500" />
                                </div>
                                <div>
                                  <h3 className="font-display font-bold text-green-900
                                    leading-snug">
                                    {q.title}
                                  </h3>
                                  <div className="flex items-center gap-2 mt-1.5">
                                    <span className="text-xs text-green-500">
                                      by {q.author?.name}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-green-300" />
                                    <span className="inline-flex items-center gap-1 text-xs
                                      font-medium text-rose-600 bg-rose-50 px-2 py-0.5
                                      rounded-md border border-rose-200">
                                      <AlertTriangle size={10} />
                                      {q.reports?.length || 0} reports
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2 shrink-0">
                              <button
                                onClick={() => moderateQuestion(q._id, 'active')}
                                className="flex items-center gap-1.5 px-4 py-2.5
                                  rounded-xl bg-gradient-to-r from-emerald-500
                                  to-green-600 text-white text-xs font-semibold
                                  shadow-md shadow-emerald-500/20 hover:shadow-lg
                                  hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <CheckCircle size={14} /> Keep
                              </button>
                              <button
                                onClick={() => moderateQuestion(q._id, 'removed')}
                                className="flex items-center gap-1.5 px-4 py-2.5
                                  rounded-xl bg-white border-2 border-rose-200
                                  text-rose-600 text-xs font-semibold hover:bg-rose-50
                                  hover:border-rose-300 hover:-translate-y-0.5
                                  transition-all duration-300"
                              >
                                <XCircle size={14} /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ═══════════ USERS ═══════════ */}
          {tab === 'users' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-violet-500" />
                    <h2 className="font-display font-bold text-green-900">
                      User Management
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-violet-100
                      text-violet-700 text-xs font-bold">
                      {users.length}
                    </span>
                  </div>

                  {/* Search */}
                  <div className="relative w-full sm:w-72">
                    <input
                      className="w-full py-2.5 pl-10 pr-4 text-sm rounded-xl border-2
                        border-green-200 bg-green-50/30 text-green-800
                        placeholder-green-400 focus:border-teal-400 focus:bg-white
                        focus:outline-none focus:ring-4 focus:ring-teal-500/10
                        transition-all duration-200"
                      placeholder="Search users..."
                      value={searchUser}
                      onChange={e => setSearchUser(e.target.value)}
                    />
                    <Users size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-400" />
                  </div>
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="bg-white rounded-2xl border border-green-100
                      p-4 flex items-center gap-4 animate-pulse">
                      <div className="w-11 h-11 rounded-xl bg-green-50" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-32 bg-green-50 rounded" />
                        <div className="h-3 w-48 bg-green-50 rounded" />
                      </div>
                      <div className="h-7 w-16 bg-green-50 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : filteredUsers.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No users found"
                  description="No users match your search criteria."
                />
              ) : (
                <FadeIn delay={100}>
                  <div className="bg-white rounded-2xl border border-green-100
                    shadow-sm overflow-hidden">
                    {filteredUsers.map((u, idx) => (
                      <div
                        key={u._id}
                        className={`flex items-center justify-between p-4 sm:p-5
                          gap-4 hover:bg-green-50/50 transition-colors duration-200 ${
                            idx !== filteredUsers.length - 1
                              ? 'border-b border-green-50'
                              : ''
                          }`}
                      >
                        {/* User info */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className={`w-11 h-11 rounded-xl flex items-center
                            justify-center text-sm font-bold shrink-0 ${
                              u.role === 'admin'
                                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm'
                                : 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white shadow-sm'
                            }`}>
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-green-900 text-sm
                              truncate">
                              {u.name}
                            </div>
                            <div className="text-green-500 text-xs truncate">
                              {u.email}
                            </div>
                          </div>
                        </div>

                        {/* Right side */}
                        <div className="flex items-center gap-3 shrink-0">
                          {/* Role badge */}
                          <span className={`hidden sm:inline-flex items-center gap-1
                            text-xs font-semibold px-2.5 py-1 rounded-lg ${
                              u.role === 'admin'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-green-50 text-green-700 border border-green-200'
                            }`}>
                            {u.role === 'admin' && <Shield size={10} />}
                            {u.role}
                          </span>

                          {/* Points */}
                          <span className="hidden sm:inline-flex items-center gap-1
                            text-xs font-medium text-teal-600 bg-teal-50 px-2.5 py-1
                            rounded-lg border border-teal-100">
                            <Star size={10} className="fill-teal-500 text-teal-500" />
                            {u.points?.toLocaleString() || 0}
                          </span>

                          {/* Active/Disabled toggle */}
                          <button
                            onClick={() => toggleUser(u._id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5
                              rounded-lg text-xs font-semibold border-2
                              transition-all duration-300 hover:-translate-y-0.5 ${
                                u.isActive
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
                              }`}
                          >
                            {u.isActive ? (
                              <><UserCheck size={12} /> Active</>
                            ) : (
                              <><UserX size={12} /> Disabled</>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </FadeIn>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}