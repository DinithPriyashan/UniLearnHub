import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Shield, Users, BookOpen, MessageSquare, CheckCircle,
  XCircle, BarChart2, Star, Trash2, Sparkles,
  DollarSign, Clock, FileText, AlertTriangle,
  Download, Lock, Activity, ArrowLeft,
  Search, CalendarDays, ChevronDown, Edit, Eye, // Added Eye here
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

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

const RESOURCE_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'lecture_note', label: 'Lecture Notes' },
  { value: 'past_paper', label: 'Past Papers' },
  { value: 'slide', label: 'Slides' },
  { value: 'assignment', label: 'Assignments' },
  { value: 'solution', label: 'Solutions' },
  { value: 'other', label: 'Other' },
];

const RESOURCE_STATUS = [
  { value: 'all', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const USER_INACTIVE_AFTER_MS = 30 * 24 * 60 * 60 * 1000;

const getUserLastActiveDate = (user) => {
  const value = user.lastActiveAt || user.updatedAt || user.createdAt;
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};

const isUserDisplayActive = (user) => {
  const lastActiveDate = getUserLastActiveDate(user);
  return Boolean(
    user.isActive &&
    lastActiveDate &&
    Date.now() - lastActiveDate.getTime() <= USER_INACTIVE_AFTER_MS
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATION COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.05 }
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

function AnimatedCounter({ end, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    started.current = false;
    setCount(0);
  }, [end]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const target = parseInt(end) || 0;
          if (target === 0) { setCount(0); return; }
          const duration = 1200;
          const startTime = performance.now();
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
            else setCount(target);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.1 }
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

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-green-100 p-6 space-y-4 animate-pulse">
      <div className="flex justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-5 w-3/4 bg-green-50 rounded-lg" />
          <div className="h-4 w-1/2 bg-green-50 rounded-lg" />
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

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="text-center py-16 space-y-4">
      <div className="w-20 h-20 mx-auto rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center">
        <Icon size={36} className="text-green-300" />
      </div>
      <h3 className="text-xl font-bold text-green-800">{title}</h3>
      <p className="text-green-500 text-sm max-w-sm mx-auto">{description}</p>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, from, to, delay = 0, isString = false }) {
  return (
    <FadeIn delay={delay}>
      <div className="group relative bg-white rounded-2xl border border-green-100
        p-6 shadow-sm hover:shadow-lg hover:-translate-y-1
        transition-all duration-300 overflow-hidden">
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${from} ${to}
          scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0 pr-3">
            <p className="text-green-500 text-xs font-medium mb-2">{label}</p>
            <p className="text-2xl font-extrabold text-green-900 truncate">
              {isString
                ? (value ?? '—')
                : <AnimatedCounter end={value ?? 0} />
              }
            </p>
          </div>
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${from} ${to}
            flex items-center justify-center shadow-md shrink-0`}>
            <Icon size={22} className="text-white" />
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DASHBOARD PANEL  (isolated so it can show its own error)
// ═══════════════════════════════════════════════════════════════════════════

function DashboardPanel() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    axios.get('/api/analytics/admin')
      .then(res => {
        console.log('📊 Analytics response:', res.data);
        setAnalytics(res.data);
      })
      .catch(err => {
        console.error('❌ Analytics error:', err);
        setError(err.response?.data?.message || err.message || 'Failed to load analytics');
      })
      .finally(() => setLoading(false));
  }, []);

  const revenue = analytics?.revenue?.find(r => r._id === 'success')?.total ?? 0;

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-green-100 p-6 animate-pulse">
              <div className="h-3 w-24 bg-green-50 rounded mb-4" />
              <div className="h-8 w-16 bg-green-50 rounded" />
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-green-100 p-6 animate-pulse h-64" />
          ))}
        </div>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center space-y-3">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 flex items-center justify-center">
          <XCircle size={28} className="text-rose-500" />
        </div>
        <h3 className="font-bold text-rose-800 text-lg">Failed to load dashboard</h3>
        <p className="text-rose-600 text-sm">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-5 py-2 rounded-xl bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  // ── No data ──────────────────────────────────────────────────────────────
  if (!analytics) {
    return (
      <EmptyState
        icon={BarChart2}
        title="No analytics data"
        description="No data returned from the server yet."
      />
    );
  }

  // ── Success ──────────────────────────────────────────────────────────────
  const recentActivity  = analytics.recentActivity  ?? {};
  const byType          = Array.isArray(analytics.byType)  ? analytics.byType  : [];
  const usersByRole     = Array.isArray(analytics.users)   ? analytics.users   : [];

  const barData = byType.map(t => ({
    name: (t._id ?? 'Other').replace(/_/g, ' '),
    count: t.count      ?? 0,
    downloads: t.downloads ?? 0,
  }));

  const pieData = usersByRole.map(u => ({
    name:  u._id   ?? 'unknown',
    value: u.count ?? 0,
  }));

  return (
    <div className="space-y-8">

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          label="New Resources (7d)"
          value={recentActivity.resources ?? 0}
          icon={BookOpen}
          from="from-teal-500" to="to-cyan-500"
          delay={0}
        />
        <StatCard
          label="New Questions (7d)"
          value={recentActivity.questions ?? 0}
          icon={MessageSquare}
          from="from-emerald-500" to="to-green-500"
          delay={80}
        />
        <StatCard
          label="New Users (7d)"
          value={recentActivity.users ?? 0}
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

      {/* ── Charts ── */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Bar chart */}
        <FadeIn delay={100}>
          <div className="bg-white rounded-2xl border border-green-100
            shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
            <div className="px-6 py-5 border-b border-green-50 bg-gradient-to-r from-teal-50/50 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600
                  flex items-center justify-center shadow-sm">
                  <BarChart2 size={16} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-green-900 text-sm">Resources by Type</h3>
                  <p className="text-green-500 text-xs">Distribution overview</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {barData.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-green-400 text-sm">
                  No resource data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#0d9488" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#065f46', fontSize: 11 }}
                      axisLine={false} tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#065f46', fontSize: 11 }}
                      axisLine={false} tickLine={false}
                    />
                    <Tooltip contentStyle={ttStyle} cursor={{ fill: 'rgba(13,148,136,0.05)' }} />
                    <Bar dataKey="count" fill="url(#barGrad)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </FadeIn>

        {/* Pie chart */}
        <FadeIn delay={200}>
          <div className="bg-white rounded-2xl border border-green-100
            shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden">
            <div className="px-6 py-5 border-b border-green-50 bg-gradient-to-r from-violet-50/50 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600
                  flex items-center justify-center shadow-sm">
                  <Users size={16} className="text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-green-900 text-sm">Users by Role</h3>
                  <p className="text-green-500 text-xs">Role distribution</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {pieData.length === 0 ? (
                <div className="h-[220px] flex items-center justify-center text-green-400 text-sm">
                  No user data yet
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%" cy="50%"
                        innerRadius={50} outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                        labelLine={{ stroke: '#d1fae5' }}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={ttStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-3 mt-3">
                    {pieData.map((item, i) => (
                      <div key={item.name} className="flex items-center gap-1.5">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-xs text-green-600 font-medium capitalize">
                          {item.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </FadeIn>

      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// EDIT RESOURCE MODAL
// ═══════════════════════════════════════════════════════════════════════════

function EditResourceModal({ resource, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title:       resource.title       || '',
    description: resource.description || '',
    type:        resource.type        || 'lecture_note',
    faculty:     resource.faculty     || '',
    year:        resource.year        || '1',
    semester:    resource.semester    || '1',
    module:      resource.module      || '',
    isPremium:   resource.isPremium   || false,
    price:       resource.price       || '',
    status:      resource.status      || 'pending',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`/api/admin/resources/${resource._id}`, formData);
      toast.success('Resource updated!');
      onSave();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update resource');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4
          flex items-center justify-between rounded-t-3xl z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600
              flex items-center justify-center">
              <Edit size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Edit Resource</h2>
              <p className="text-sm text-slate-500">Update resource information</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors">
            <XCircle size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Title <span className="text-rose-500">*</span>
            </label>
            <input type="text" required
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
            <textarea rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all resize-none"
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Type</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value })}
              >
                {RESOURCE_TYPES.filter(t => t.value !== 'all').map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Faculty</label>
              <input type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                value={formData.faculty}
                onChange={e => setFormData({ ...formData, faculty: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Module</label>
              <input
                type="text"
                placeholder="CS1234"
                maxLength={6}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all uppercase tracking-widest"
                value={formData.module}
                onChange={e => {
                  const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                  const letters = raw.slice(0, 2).replace(/[^A-Z]/g, '');
                  const digits = raw.slice(2).replace(/[^0-9]/g, '').slice(0, 4);
                  setFormData({ ...formData, module: letters + digits });
                }}
              />
              {formData.module.length > 0 && (
                <p className={`text-xs mt-1.5 ${
                  /^[A-Z]{2}[0-9]{4}$/.test(formData.module)
                    ? 'text-emerald-500'
                    : 'text-amber-500'
                }`}>
                  {/^[A-Z]{2}[0-9]{4}$/.test(formData.module)
                    ? '✓ Valid module code'
                    : `Format: 2 letters + 4 digits (e.g. CS1234) — ${
                        formData.module.length < 2
                          ? `${2 - formData.module.length} letter(s) needed`
                          : formData.module.length < 6
                          ? `${6 - formData.module.length} digit(s) needed`
                          : ''
                      }`
                  }
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Year</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                value={formData.year}
                onChange={e => setFormData({ ...formData, year: e.target.value })}
              >
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Semester</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                value={formData.semester}
                onChange={e => setFormData({ ...formData, semester: e.target.value })}
              >
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
            <input type="checkbox" id="isPremium"
              className="w-5 h-5 rounded accent-amber-500"
              checked={formData.isPremium}
              onChange={e => setFormData({ ...formData, isPremium: e.target.checked, price: e.target.checked ? formData.price : '' })}
            />
            <label htmlFor="isPremium" className="flex-1">
              <span className="block text-sm font-semibold text-amber-800">Premium Resource</span>
              <span className="text-xs text-amber-600">Students must pay to download</span>
            </label>
          </div>

          {formData.isPremium && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Price (LKR) <span className="text-rose-500">*</span>
              </label>
              <input type="number" min="1" required={formData.isPremium}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function AdminPage() {
  const location = useLocation();
  const initialTab = ['dashboard', 'all-resources', 'pending', 'questions', 'users'].includes(location.state?.tab)
    ? location.state.tab
    : 'dashboard';
  const [tab, setTab] = useState(initialTab);

  // per-tab data
  const [allResources,       setAllResources]       = useState([]);
  const [pendingResources,   setPendingResources]   = useState([]);
  const [reportedQuestions,  setReportedQuestions]  = useState([]);
  const [users,              setUsers]              = useState([]);
  const [loading,            setLoading]            = useState(false);

  // resource filters
  const [resourceSearch,       setResourceSearch]       = useState('');
  const [resourceTypeFilter,   setResourceTypeFilter]   = useState('all');
  const [resourceStatusFilter, setResourceStatusFilter] = useState('all');

  // edit modal
  const [editingResource, setEditingResource] = useState(null);

  // user filters & pagination
  const [searchUser,      setSearchUser]      = useState('');
  const [userRoleFilter,  setUserRoleFilter]  = useState('all');
  const [userStatusFilter,setUserStatusFilter]= useState('all');
  const [userDateFilter,  setUserDateFilter]  = useState('all');
  const [userPage,        setUserPage]        = useState(1);
  const [userRowsPerPage, setUserRowsPerPage] = useState(10);

  // ── fetch on tab change (skip dashboard — DashboardPanel fetches itself) ──
  useEffect(() => {
    if (tab === 'dashboard') return;

    setLoading(true);
    const endpoints = {
      'pending':        { setter: setPendingResources,  key: 'resources', url: '/api/admin/resources/pending' },
      'all-resources':  { setter: setAllResources,      key: 'resources', url: '/api/admin/resources' },
      'questions':      { setter: setReportedQuestions, key: 'questions', url: '/api/admin/questions/reported' },
      'users':          { setter: setUsers,             key: 'users',     url: '/api/admin/users' },
    };

    const cfg = endpoints[tab];
    if (!cfg) { setLoading(false); return; }

    axios.get(cfg.url)
      .then(res => cfg.setter(res.data[cfg.key] ?? res.data ?? []))
      .catch((err) => {
        console.error('Data fetch error:', err);
        toast.error('Failed to load data');
      })
      .finally(() => setLoading(false));
  }, [tab]);

  useEffect(() => {
    if (['dashboard', 'all-resources', 'pending', 'questions', 'users'].includes(location.state?.tab)) {
      setTab(location.state.tab);
    }
  }, [location.state]);

  // ── resource actions ──────────────────────────────────────────────────────
  const updateResourceStatus = async (id, status) => {
    try {
      await axios.put(`/api/admin/resources/${id}/status`, { status });
      setPendingResources(p => p.filter(r => r._id !== id));
      setAllResources(p => p.map(r => r._id === id ? { ...r, status } : r));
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
      setAllResources(p => p.filter(r => r._id !== id));
      toast.success('Resource deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleEditSave = () => {
    const url = tab === 'pending' ? '/api/admin/resources/pending' : '/api/admin/resources';
    const setter = tab === 'pending' ? setPendingResources : setAllResources;
    axios.get(url).then(res => setter(res.data.resources ?? [])).catch(() => {});
  };

  // ── question moderation ───────────────────────────────────────────────────
  const moderateQuestion = async (id, status) => {
    const defaults = {
      active:   'Report reviewed and dismissed',
      resolved: 'Issue reviewed and resolved',
      deleted:  'Question removed by admin moderation',
    };
    const reason = window.prompt('Enter moderation reason:', defaults[status] ?? '');
    if (reason === null) return;
    if (!reason.trim()) { toast.error('Reason is required'); return; }
    try {
      await axios.put(`/api/admin/questions/${id}/status`, { status, moderationReason: reason.trim() });
      setReportedQuestions(p => p.filter(q => q._id !== id));
      toast.success(`Question ${status}!`);
    } catch (err) { toast.error(err?.response?.data?.message || 'Action failed'); }
  };

  // ── user management ───────────────────────────────────────────────────────
  const toggleUser = async (id) => {
    try {
      const res = await axios.put(`/api/admin/users/${id}/toggle`);
      setUsers(p => p.map(u => u._id === id ? res.data.user : u));
      toast.success('User status updated');
    } catch { toast.error('Action failed'); }
  };

  const changeUserRole = async (id, role) => {
    try {
      const res = await axios.put(`/api/admin/users/${id}/role`, { role });
      setUsers(p => p.map(u => u._id === id ? res.data.user : u));
      toast.success('Role updated');
    } catch { toast.error('Role update failed'); }
  };

  const resetUserFilters = () => {
    setSearchUser('');
    setUserRoleFilter('all');
    setUserStatusFilter('all');
    setUserDateFilter('all');
    setUserPage(1);
  };

  const exportUsers = () => {
    if (!users.length) { toast.error('No users to export'); return; }
    const rows = [
      ['Name','Email','Username','Status','Role','Faculty','Year','Points','Joined','Last Active'],
      ...users.map(u => [
        u.name || '', u.email || '', u.email?.split('@')[0] || '',
        isUserDisplayActive(u) ? 'Active' : 'Inactive', u.role || '',
        u.faculty || '', u.year || '', u.points || 0,
        new Date(u.createdAt).toLocaleDateString(),
        getUserLastActiveDate(u)?.toLocaleString() || '',
      ]),
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'unilearn-users.csv',
    });
    a.click();
    toast.success('Export downloaded');
  };

  // ── formatters ────────────────────────────────────────────────────────────
  const fmt = {
    dateTime: d => d ? new Date(d).toLocaleString('en-US', { month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit' }) : '-',
    date:     d => d ? new Date(d).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' }) : '-',
    relative: d => {
      if (!d) return '-';
      const s = Math.max(0, Math.floor((Date.now() - new Date(d)) / 1000));
      if (s < 60) return 'Just now';
      for (const [l, v] of [['year',31536000],['month',2592000],['week',604800],['day',86400],['hour',3600],['minute',60]]) {
        const n = Math.floor(s / v);
        if (n >= 1) return `${n} ${l}${n > 1 ? 's' : ''} ago`;
      }
      return 'Just now';
    },
  };

  // ── derived / filtered data ───────────────────────────────────────────────
  const filteredResources = allResources
    .filter(r => {
      const q = resourceSearch.toLowerCase();
      return !q || [r.title, r.module, r.faculty].some(f => f?.toLowerCase().includes(q));
    })
    .filter(r => resourceTypeFilter   === 'all' || r.type   === resourceTypeFilter)
    .filter(r => resourceStatusFilter === 'all' || r.status === resourceStatusFilter);

  const filteredUsers = users
    .filter(u => {
      const q = searchUser.toLowerCase();
      return !q || [u.name, u.email, u.faculty].some(f => f?.toLowerCase().includes(q));
    })
    .filter(u => userRoleFilter   === 'all' || u.role === userRoleFilter)
    .filter(u => userStatusFilter === 'all' || (userStatusFilter === 'active' ? isUserDisplayActive(u) : !isUserDisplayActive(u)))
    .filter(u => {
      if (userDateFilter === 'all') return true;
      const ms = { '30d': 30, '365d': 365 }[userDateFilter] * 86400000;
      return ms ? Date.now() - new Date(u.createdAt) <= ms : true;
    });

  const userSummary = {
    total:  users.length,
    active: users.filter(isUserDisplayActive).length,
    admins: users.filter(u => u.role === 'admin').length,
  };

  const userTotalPages  = Math.max(1, Math.ceil(filteredUsers.length / userRowsPerPage));
  const paginatedUsers  = filteredUsers.slice((userPage - 1) * userRowsPerPage, userPage * userRowsPerPage);
  const winStart        = Math.max(1, Math.min(userPage - 1, userTotalPages - 2));
  const visiblePages    = Array.from({ length: Math.min(3, userTotalPages) }, (_, i) => winStart + i);

  useEffect(() => { setUserPage(1); }, [searchUser, userRoleFilter, userStatusFilter, userDateFilter, userRowsPerPage]);

  const tabs = [
    { id: 'dashboard',     label: 'Dashboard',    icon: BarChart2,     count: null },
    { id: 'all-resources', label: 'All Resources', icon: BookOpen,      count: allResources.length    || null },
    { id: 'pending',       label: 'Pending',       icon: Clock,         count: pendingResources.length || null },
    { id: 'questions',     label: 'Reported Q&A',  icon: MessageSquare, count: reportedQuestions.length || null },
    { id: 'users',         label: 'Users',         icon: Users,         count: users.length            || null },
  ];

  // ════════════════════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════════════════════
  return (
    <>
      <style>{`
        @keyframes fade-in  { from{opacity:0} to{opacity:1} }
        @keyframes slide-up { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .animate-fade-in  { animation: fade-in  0.2s ease-out; }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>

      {editingResource && (
        <EditResourceModal
          resource={editingResource}
          onClose={() => setEditingResource(null)}
          onSave={handleEditSave}
        />
      )}

      <div className="min-h-screen bg-slate-50/30">

        {/* ── Hero Header ───────────────────────────────────────────────── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-amber-50/60 via-green-50/40 to-white border-b border-green-100">
          <div className="absolute inset-0 -z-10 opacity-15"
            style={{ backgroundImage:'radial-gradient(circle,#d1d5db 1px,transparent 1px)', backgroundSize:'28px 28px' }} />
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
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-green-900 tracking-tight">
                      Admin Panel
                    </h1>
                    <p className="text-green-600 text-sm mt-1">
                      Manage resources, users and platform integrity
                    </p>
                  </div>
                </div>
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

            {/* Tabs */}
            <FadeIn delay={100}>
              <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1 mt-8">
                {tabs.map(({ id, label, icon: Icon, count }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold
                      whitespace-nowrap transition-all duration-300 border-2 ${
                      tab === id
                        ? 'bg-gradient-to-r from-teal-600 to-emerald-600 border-transparent text-white shadow-lg shadow-teal-500/20'
                        : 'bg-white/70 border-transparent text-green-600 hover:text-green-800 hover:bg-white hover:border-green-200'
                    }`}
                  >
                    <Icon size={16} />
                    {label}
                    {count > 0 && (
                      <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                        tab === id ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-600'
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

        {/* ── Page Body ─────────────────────────────────────────────────── */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

          {/* ══ DASHBOARD ══ */}
          {tab === 'dashboard' && <DashboardPanel />}

          {/* ══ ALL RESOURCES ══ */}
          {tab === 'all-resources' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-teal-500" />
                    <h2 className="font-bold text-green-900">All Resources</h2>
                    {filteredResources.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-700 text-xs font-bold">
                        {filteredResources.length}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        className="pl-9 pr-4 py-2 text-sm rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none transition-all"
                        placeholder="Search…"
                        value={resourceSearch}
                        onChange={e => setResourceSearch(e.target.value)}
                      />
                    </div>
                    <select
                      className="px-3 py-2 text-sm rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none"
                      value={resourceTypeFilter}
                      onChange={e => setResourceTypeFilter(e.target.value)}
                    >
                      {RESOURCE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                    <select
                      className="px-3 py-2 text-sm rounded-xl border-2 border-slate-200 focus:border-violet-400 outline-none"
                      value={resourceStatusFilter}
                      onChange={e => setResourceStatusFilter(e.target.value)}
                    >
                      {RESOURCE_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-4">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
              ) : filteredResources.length === 0 ? (
                <EmptyState icon={BookOpen} title="No resources found" description="Try adjusting your filters." />
              ) : (
                <div className="space-y-4">
                  {filteredResources.map((r, idx) => (
                    <FadeIn key={r._id} delay={idx * 50}>
                      <div className="bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                        <div className={`h-1 w-full bg-gradient-to-r ${
                          r.status === 'approved' ? 'from-emerald-400 to-green-500'
                          : r.status === 'rejected' ? 'from-rose-400 to-pink-500'
                          : 'from-amber-400 to-orange-500'
                        }`} />
                        <div className="p-5">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                                <FileText size={18} className="text-emerald-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-green-900 text-sm leading-snug">{r.title}</h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                  <span className="text-xs px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100 font-medium">{r.module}</span>
                                  <span className="text-xs text-green-500">{r.faculty}</span>
                                  <span className="text-xs text-green-500">• Year {r.year}</span>
                                  <span className={`text-xs font-semibold ${
                                    r.status === 'approved' ? 'text-emerald-600'
                                    : r.status === 'rejected' ? 'text-rose-600'
                                    : 'text-amber-600'
                                  }`}>• {r.status}</span>
                                  {r.isPremium
                                    ? <span className="text-xs px-2 py-0.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 flex items-center gap-1"><Lock size={9}/> LKR {r.price}</span>
                                    : <span className="text-xs px-2 py-0.5 rounded-lg bg-green-50 text-green-600 border border-green-200">Free</span>
                                  }
                                  <span className="text-xs text-green-400">by {r.uploader?.name}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2 shrink-0">
                              <button onClick={() => setEditingResource(r)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white text-xs font-semibold hover:shadow-md transition-all">
                                <Edit size={13}/> Edit
                              </button>
                              {r.status === 'pending' && <>
                                <button onClick={() => updateResourceStatus(r._id, 'approved')}
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-semibold hover:shadow-md transition-all">
                                  <CheckCircle size={13}/> Approve
                                </button>
                                <button onClick={() => updateResourceStatus(r._id, 'rejected')}
                                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 transition-all">
                                  <XCircle size={13}/> Reject
                                </button>
                              </>}
                              <button onClick={() => verifyResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-amber-200 text-amber-600 text-xs font-semibold hover:bg-amber-50 transition-all">
                                <Star size={13}/> Verify
                              </button>
                              <button onClick={() => deleteResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-green-200 text-green-400 text-xs hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all">
                                <Trash2 size={13}/>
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

          {/* ══ PENDING ══ */}
          {tab === 'pending' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-amber-500" />
                  <h2 className="font-bold text-green-900">Pending Approval</h2>
                  {pendingResources.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                      {pendingResources.length}
                    </span>
                  )}
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-4">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
              ) : pendingResources.length === 0 ? (
                <EmptyState icon={CheckCircle} title="All caught up!" description="No pending resources to review." />
              ) : (
                <div className="space-y-4">
                  {pendingResources.map((r, idx) => (
                    <FadeIn key={r._id} delay={idx * 70}>
                      <div className="bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                        <div className="h-1 w-full bg-gradient-to-r from-amber-400 to-orange-500" />
                        <div className="p-5">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                                <FileText size={18} className="text-amber-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-green-900 text-sm">{r.title}</h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                  <span className="text-xs px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100 font-medium">{r.module}</span>
                                  <span className="text-xs text-green-500">{r.faculty} • Year {r.year}</span>
                                  <span className="text-xs text-green-400">by {r.uploader?.name} ({r.uploader?.email})</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2 shrink-0">
                              <button onClick={() => setEditingResource(r)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white text-xs font-semibold hover:shadow-md transition-all">
                                <Edit size={13}/> Edit
                              </button>
                              <button onClick={() => updateResourceStatus(r._id, 'approved')}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-semibold hover:shadow-md transition-all">
                                <CheckCircle size={13}/> Approve
                              </button>
                              <button onClick={() => updateResourceStatus(r._id, 'rejected')}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 transition-all">
                                <XCircle size={13}/> Reject
                              </button>
                              <button onClick={() => verifyResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-amber-200 text-amber-600 text-xs font-semibold hover:bg-amber-50 transition-all">
                                <Star size={13}/> Verify
                              </button>
                              <button onClick={() => deleteResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-green-200 text-green-400 text-xs hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all">
                                <Trash2 size={13}/>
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

          {/* ══ REPORTED QUESTIONS ══ */}
          {tab === 'questions' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-rose-500" />
                  <h2 className="text-xl font-bold text-violet-950">Reported Questions</h2>
                  {reportedQuestions.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                      {reportedQuestions.length}
                    </span>
                  )}
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-4">{[1,2,3].map(i=><SkeletonCard key={i}/>)}</div>
              ) : reportedQuestions.length === 0 ? (
                <EmptyState icon={MessageSquare} title="No reported questions" description="The community is behaving well!" />
              ) : (
                <div className="space-y-4">
                  {reportedQuestions.map((q, idx) => {
                    const sorted = Array.isArray(q.reports)
                      ? [...q.reports].sort((a,b) => new Date(b.createdAt||0) - new Date(a.createdAt||0))
                      : [];
                    const latest = sorted[0] ?? null;
                    const uniqueCount = new Set(q.reports?.map(r => r?.user?._id || r?.user).filter(Boolean)).size;

                    return (
                      <FadeIn key={q._id} delay={idx * 70}>
                        <div className="overflow-hidden rounded-[1.5rem] border border-violet-200 bg-white shadow-lg shadow-violet-500/10 transition-all duration-300 hover:shadow-xl hover:shadow-fuchsia-500/15">
                          <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500" />
                          <div className="p-5">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                              <div className="flex-1 space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 text-white shadow-md shadow-fuchsia-500/25">
                                    <MessageSquare size={18} />
                                  </div>
                                  <div>
                                    <Link
                                      to={`/questions/${q._id}`}
                                      state={{ fromAdminReportedQuestions: true, returnTab: 'questions' }}
                                      className="group inline-flex items-center gap-2 text-lg font-bold leading-snug text-violet-950 transition-colors hover:text-fuchsia-700"
                                    >
                                      <span>{q.title || 'Untitled question'}</span>
                                      <Eye size={15} className="opacity-60 transition group-hover:opacity-100" />
                                    </Link>
                                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                      <span className="text-sm font-semibold text-slate-600">by {q.author?.name || 'Unknown user'}</span>
                                      <span className="h-1 w-1 rounded-full bg-violet-300" />
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                        <AlertTriangle size={9}/> {q.reports?.length || 0} reports
                                      </span>
                                      <span className="text-sm text-slate-600">{uniqueCount} unique reporters</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4">
                                  <p className="mb-1 text-sm font-bold text-violet-900">Latest report</p>
                                  <p className="whitespace-pre-wrap text-base leading-7 text-slate-800">{latest?.reason || 'No reason provided'}</p>
                                  <p className="mt-2 text-sm text-slate-600">
                                    by {latest?.user?.name || 'Unknown'} — {fmt.dateTime(latest?.createdAt)}
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-2 shrink-0">
                                <Link
                                  to={`/questions/${q._id}`}
                                  state={{ fromAdminReportedQuestions: true, returnTab: 'questions' }}
                                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:-translate-y-0.5 transition-all duration-300"
                                >
                                  <Eye size={14} /> View
                                </Link>
                                <button
                                  onClick={() => moderateQuestion(q._id, 'active')}
                                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                                >
                                  <CheckCircle size={14} /> Keep
                                </button>
                                <button onClick={() => moderateQuestion(q._id, 'deleted')}
                                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 transition-all">
                                  <XCircle size={13}/> Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ══ USERS ══ */}
          {tab === 'users' && (
            <div className="space-y-6">
              <FadeIn>
                <div className="relative overflow-hidden rounded-[2rem] border border-slate-200
                  bg-gradient-to-br from-slate-50 via-white to-slate-100 px-6 py-10 text-center shadow-sm">
                  <div className="relative space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200
                      bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-slate-500">
                      <Users size={13} className="text-slate-400" /> Team directory
                    </div>
                    <h2 className="text-4xl font-extrabold tracking-tight text-slate-700">User Management</h2>
                    <p className="mx-auto max-w-2xl text-slate-500">
                      Manage all users in one place. Control access, assign roles, and monitor the member base.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                        {userSummary.active} active
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600">
                        {userSummary.admins} admins
                      </span>
                      <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600">
                        {userSummary.total} total
                      </span>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-3">{[1,2,3,4,5].map(i=>(
                  <div key={i} className="rounded-3xl border border-slate-200 bg-white p-4 animate-pulse h-20"/>
                ))}</div>
              ) : filteredUsers.length === 0 ? (
                <FadeIn delay={100}>
                  <div className="rounded-[2rem] border border-slate-200 bg-white px-6 py-14 text-center shadow-xl">
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-300">
                      <Users size={36} />
                    </div>
                    <h3 className="text-xl font-bold text-green-800">No users found</h3>
                    <p className="mx-auto mt-3 max-w-sm text-sm text-green-600">
                      Try changing the search or filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetUserFilters}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
                    >
                      <ArrowLeft size={16} />
                      Back to User Management
                    </button>
                  </div>
                </FadeIn>
              ) : (
                <FadeIn delay={100}>
                  <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl">
                    {/* Toolbar */}
                    <div className="border-b border-slate-200 bg-slate-50/80 p-4 sm:p-6">
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                        <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                          <div className="relative">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            <input
                              className="w-full rounded-full border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-200/70"
                              placeholder="Search users…"
                              value={searchUser}
                              onChange={e => setSearchUser(e.target.value)}
                            />
                          </div>

                          {[
                            { icon: Users,        val: userRoleFilter,   set: setUserRoleFilter,   opts: [['all','Role'],['admin','Admin'],['student','Student']] },
                            { icon: Activity,     val: userStatusFilter, set: setUserStatusFilter, opts: [['all','Status'],['active','Active'],['inactive','Inactive']] },
                            { icon: CalendarDays, val: userDateFilter,   set: setUserDateFilter,   opts: [['all','Date'],['30d','Last 30 days'],['365d','Last year']] },
                          ].map(({ icon: Ic, val, set, opts }, i) => (
                            <label key={i} className="relative">
                              <Ic size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                              <select
                                className="w-full appearance-none rounded-full border border-slate-300 bg-white py-3 pl-11 pr-10 text-sm text-slate-700 outline-none focus:border-slate-500"
                                value={val} onChange={e => set(e.target.value)}
                              >
                                {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                              </select>
                              <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            </label>
                          ))}
                        </div>
                        <button onClick={exportUsers}
                          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:border-slate-400 hover:bg-slate-50 transition">
                          <Download size={15}/> Export CSV
                        </button>
                      </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                      <div className="min-w-[1000px]">
                        <div className="grid grid-cols-[2fr_2.2fr_1.3fr_1.1fr_1.1fr_1.5fr_1.3fr_1.1fr]
                          gap-4 bg-slate-700 px-6 py-4 text-sm font-semibold text-slate-100">
                          <div>Full Name</div><div>Email</div><div>Username</div>
                          <div>Status</div><div>Role</div><div>Joined</div>
                          <div>Last Active</div><div className="text-right">Actions</div>
                        </div>

                        {paginatedUsers.map((u, idx) => {
                          const displayActive = isUserDisplayActive(u);
                          const lastActiveDate = getUserLastActiveDate(u);

                          return (
                          <div key={u._id}
                            className={`grid grid-cols-[2fr_2.2fr_1.3fr_1.1fr_1.1fr_1.5fr_1.3fr_1.1fr]
                              gap-4 items-center px-6 py-4 text-sm text-slate-600 hover:bg-slate-50 transition ${
                              idx !== paginatedUsers.length - 1 ? 'border-b border-slate-100' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                                u.role === 'admin'
                                  ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                                  : 'bg-gradient-to-br from-sky-500 to-indigo-500'
                              }`}>
                                {u.name?.[0]?.toUpperCase() || 'U'}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-slate-700">{u.name}</div>
                                <div className="truncate text-xs text-slate-400">
                                  {u.faculty || 'General'}{u.year ? ` • Year ${u.year}` : ''}
                                </div>
                              </div>
                            </div>
                            <div className="truncate">{u.email}</div>
                            <div className="truncate text-slate-500">{u.email?.split('@')[0]}</div>
                            <div>
                              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                displayActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                              }`}>
                                {displayActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <div>
                              <select value={u.role}
                                onChange={e => changeUserRole(u._id, e.target.value)}
                                className="w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium capitalize text-slate-700 outline-none focus:border-slate-400">
                                <option value="student">Student</option>
                                <option value="admin">Admin</option>
                              </select>
                            </div>
                            <div className="text-xs">{fmt.date(u.createdAt)}</div>
                            <div className="text-xs">{lastActiveDate ? fmt.relative(lastActiveDate) : '-'}</div>
                            <div className="flex justify-end">
                              <button onClick={() => toggleUser(u._id)}
                                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                  u.isActive
                                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                }`}>
                                {u.isActive ? 'Disable' : 'Enable'}
                              </button>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4
                      border-t border-slate-200 px-6 py-5 text-sm text-slate-600">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">Rows per page</span>
                        <label className="relative">
                          <select value={userRowsPerPage}
                            onChange={e => setUserRowsPerPage(Number(e.target.value))}
                            className="appearance-none rounded-full border border-slate-300 bg-white py-2 pl-4 pr-9 font-semibold text-slate-700 outline-none">
                            {[5,10,15,20].map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                        </label>
                        <span>of <strong>{filteredUsers.length}</strong> rows</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setUserPage(p => Math.max(1, p-1))} disabled={userPage===1}
                          className="rounded-full border border-slate-200 w-9 h-9 flex items-center justify-center font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">‹</button>

                        {visiblePages[0] > 1 && <>
                          <button onClick={() => setUserPage(1)} className="rounded-full border border-slate-200 w-9 h-9 flex items-center justify-center text-slate-500 hover:bg-slate-50">1</button>
                          {visiblePages[0] > 2 && <span className="text-slate-400 px-1">…</span>}
                        </>}

                        {visiblePages.map(p => (
                          <button key={p} onClick={() => setUserPage(p)}
                            className={`rounded-full w-9 h-9 flex items-center justify-center font-semibold transition ${
                              p === userPage ? 'bg-slate-700 text-white' : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}>{p}</button>
                        ))}

                        {visiblePages[visiblePages.length-1] < userTotalPages && <>
                          {visiblePages[visiblePages.length-1] < userTotalPages-1 && <span className="text-slate-400 px-1">…</span>}
                          <button onClick={() => setUserPage(userTotalPages)} className="rounded-full border border-slate-200 w-9 h-9 flex items-center justify-center text-slate-500 hover:bg-slate-50">{userTotalPages}</button>
                        </>}

                        <button onClick={() => setUserPage(p => Math.min(userTotalPages, p+1))} disabled={userPage===userTotalPages}
                          className="rounded-full border border-slate-200 w-9 h-9 flex items-center justify-center font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">›</button>
                      </div>
                    </div>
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
