import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Shield, Users, BookOpen, MessageSquare, CheckCircle,
  XCircle, BarChart2, Star, Trash2, Sparkles, TrendingUp,
  DollarSign, Clock, FileText, AlertTriangle, UserCheck,
  UserX, ChevronRight, Eye, Download, Lock, Tag, Activity,
  Search, CalendarDays, ChevronDown, UserPlus, Edit, Filter,
  RefreshCw, Archive, Plus
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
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

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATION COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════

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

function StatCard({ label, value, icon: Icon, gradient, from, to, delay = 0, prefix = '', isString = false }) {
  return (
    <FadeIn delay={delay}>
      <div className="group relative bg-white rounded-2xl border border-green-100
        p-6 shadow-sm hover:shadow-lg hover:-translate-y-1
        transition-all duration-300 overflow-hidden">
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

// ═══════════════════════════════════════════════════════════════════════════
// EDIT RESOURCE MODAL
// ═══════════════════════════════════════════════════════════════════════════

function EditResourceModal({ resource, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: resource.title || '',
    description: resource.description || '',
    type: resource.type || 'lecture_note',
    faculty: resource.faculty || '',
    year: resource.year || '1',
    semester: resource.semester || '1',
    module: resource.module || '',
    isPremium: resource.isPremium || false,
    price: resource.price || '',
    status: resource.status || 'pending',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await axios.put(`/api/admin/resources/${resource._id}`, formData);
      toast.success('Resource updated successfully!');
      onSave();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update resource');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center">
              <Edit size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-slate-800">Edit Resource</h2>
              <p className="text-sm text-slate-500">Update resource information</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors"
          >
            <XCircle size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all resize-none h-24"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Type & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Type</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                {RESOURCE_TYPES.filter(t => t.value !== 'all').map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Faculty & Module */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Faculty</label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                value={formData.faculty}
                onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Module</label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all uppercase"
                value={formData.module}
                onChange={(e) => setFormData({ ...formData, module: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          {/* Year & Semester */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Year</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              >
                {[1, 2, 3, 4, 5].map(y => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Semester</label>
              <select
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              >
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>
            </div>
          </div>

          {/* Premium Toggle */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200">
            <input
              type="checkbox"
              id="isPremium"
              className="w-5 h-5 rounded accent-amber-500"
              checked={formData.isPremium}
              onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked, price: e.target.checked ? formData.price : '' })}
            />
            <label htmlFor="isPremium" className="flex-1">
              <span className="block text-sm font-semibold text-amber-800">Premium Resource</span>
              <span className="text-xs text-amber-600">Students must pay to download</span>
            </label>
          </div>

          {/* Price */}
          {formData.isPremium && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Price (LKR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required={formData.isPremium}
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {saving ? 'Saving...' : 'Save Changes'}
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
  const [tab, setTab] = useState('dashboard');
  const [analytics, setAnalytics] = useState(null);
  const [allResources, setAllResources] = useState([]);
  const [pendingResources, setPendingResources] = useState([]);
  const [reportedQuestions, setReportedQuestions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Resource filters
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceTypeFilter, setResourceTypeFilter] = useState('all');
  const [resourceStatusFilter, setResourceStatusFilter] = useState('all');

  // Edit modal
  const [editingResource, setEditingResource] = useState(null);

  // User filters
  const [searchUser, setSearchUser] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userDateFilter, setUserDateFilter] = useState('all');
  const [userPage, setUserPage] = useState(1);
  const [userRowsPerPage, setUserRowsPerPage] = useState(10);

  // Fetch data based on tab
  useEffect(() => {
    setLoading(true);
    if (tab === 'dashboard') {
      axios.get('/api/analytics/admin')
        .then(res => setAnalytics(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'pending') {
      axios.get('/api/admin/resources/pending')
        .then(res => setPendingResources(res.data.resources))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'all-resources') {
      axios.get('/api/admin/resources')
        .then(res => setAllResources(res.data.resources))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'questions') {
      axios.get('/api/admin/questions/reported')
        .then(res => setReportedQuestions(res.data.questions))
        .catch(() => setReportedQuestions([]))
        .finally(() => setLoading(false));
    } else if (tab === 'users') {
      axios.get('/api/admin/users')
        .then(res => setUsers(res.data.users))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab]);

  // Resource actions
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
    if (tab === 'all-resources') {
      axios.get('/api/admin/resources')
        .then(res => setAllResources(res.data.resources))
        .catch(() => {});
    } else if (tab === 'pending') {
      axios.get('/api/admin/resources/pending')
        .then(res => setPendingResources(res.data.resources))
        .catch(() => {});
    }
  };

  // Question moderation
  const moderateQuestion = async (id, status) => {
    try {
      const defaultReason = status === 'active'
        ? 'Report reviewed and dismissed'
        : status === 'resolved'
        ? 'Issue reviewed and resolved'
        : 'Question removed by admin moderation';
      const reason = window.prompt('Enter moderation reason:', defaultReason);

      if (reason === null) return;
      if (!reason.trim()) {
        toast.error('Moderation reason is required');
        return;
      }

      await axios.put(`/api/admin/questions/${id}/status`, {
        status,
        moderationReason: reason.trim(),
      });
      setReportedQuestions(p => p.filter(q => q._id !== id));
      toast.success(`Question ${status}!`);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Action failed');
    }
  };

  // User management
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
      toast.success('User role updated');
    } catch { toast.error('Role update failed'); }
  };

  const exportUsers = () => {
    if (!users.length) {
      toast.error('No users to export');
      return;
    }

    const rows = [
      ['Name', 'Email', 'Username', 'Status', 'Role', 'Faculty', 'Year', 'Points', 'Joined Date'],
      ...users.map((u) => [
        u.name || '',
        u.email || '',
        u.email?.split('@')[0] || '',
        u.isActive ? 'Active' : 'Inactive',
        u.role || '',
        u.faculty || '',
        u.year || '',
        u.points || 0,
        new Date(u.createdAt).toLocaleDateString(),
      ]),
    ];

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'unilearn-users.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('User export downloaded');
  };

  // Formatting helpers
  const formatDateTime = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const formatUserDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatRelativeDate = (date) => {
    if (!date) return '-';
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
    if (seconds < 60) return 'Just now';
    const units = [
      ['year', 31536000],
      ['month', 2592000],
      ['week', 604800],
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
    ];

    for (const [label, value] of units) {
      const amount = Math.floor(seconds / value);
      if (amount >= 1) return `${amount} ${label}${amount > 1 ? 's' : ''} ago`;
    }
    return 'Just now';
  };

  // Filter resources
  const filteredResources = allResources
    .filter(r => {
      const query = resourceSearch.toLowerCase();
      return !query ||
        r.title?.toLowerCase().includes(query) ||
        r.module?.toLowerCase().includes(query) ||
        r.faculty?.toLowerCase().includes(query);
    })
    .filter(r => resourceTypeFilter === 'all' || r.type === resourceTypeFilter)
    .filter(r => resourceStatusFilter === 'all' || r.status === resourceStatusFilter);

  // Filter users
  const filteredUsers = users
    .filter((u) => {
      const query = searchUser.toLowerCase();
      return !query ||
        u.name?.toLowerCase().includes(query) ||
        u.email?.toLowerCase().includes(query) ||
        u.faculty?.toLowerCase().includes(query);
    })
    .filter((u) => userRoleFilter === 'all' || u.role === userRoleFilter)
    .filter((u) => {
      if (userStatusFilter === 'all') return true;
      return userStatusFilter === 'active' ? u.isActive : !u.isActive;
    })
    .filter((u) => {
      if (userDateFilter === 'all') return true;
      const createdAt = new Date(u.createdAt).getTime();
      const now = Date.now();
      if (userDateFilter === '30d') return now - createdAt <= 30 * 24 * 60 * 60 * 1000;
      if (userDateFilter === '365d') return now - createdAt <= 365 * 24 * 60 * 60 * 1000;
      return true;
    });

  const userSummary = {
    total: users.length,
    active: users.filter((u) => u.isActive).length,
    admins: users.filter((u) => u.role === 'admin').length,
  };

  const userTotalPages = Math.max(1, Math.ceil(filteredUsers.length / userRowsPerPage));
  const paginatedUsers = filteredUsers.slice(
    (userPage - 1) * userRowsPerPage,
    userPage * userRowsPerPage
  );
  const pageWindowStart = Math.max(1, userPage - 1);
  const pageWindowEnd = Math.min(userTotalPages, pageWindowStart + 2);
  const visibleUserPages = [];
  for (let page = pageWindowStart; page <= pageWindowEnd; page += 1) {
    visibleUserPages.push(page);
  }

  useEffect(() => {
    setUserPage(1);
  }, [searchUser, userRoleFilter, userStatusFilter, userDateFilter, userRowsPerPage]);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2, count: null },
    { id: 'all-resources', label: 'All Resources', icon: BookOpen, count: allResources.length || null },
    { id: 'pending', label: 'Pending', icon: Clock, count: pendingResources.length || null },
    { id: 'questions', label: 'Reported Q&A', icon: MessageSquare, count: reportedQuestions.length || null },
    { id: 'users', label: 'Users', icon: Users, count: users.length || null },
  ];

  const revenue = analytics?.revenue?.find(r => r._id === 'success')?.total || 0;

  return (
    <>
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slideDown 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>

      {/* Edit Modal */}
      {editingResource && (
        <EditResourceModal
          resource={editingResource}
          onClose={() => setEditingResource(null)}
          onSave={handleEditSave}
        />
      )}

      <div className="min-h-screen">
        {/* Hero Header */}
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
          {/* DASHBOARD TAB */}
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

          {/* ALL RESOURCES TAB */}
          {tab === 'all-resources' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-teal-500" />
                    <h2 className="font-display font-bold text-green-900">All Resources</h2>
                    {filteredResources.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-700 text-xs font-bold">
                        {filteredResources.length}
                      </span>
                    )}
                  </div>

                  {/* Filters */}
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        className="pl-10 pr-4 py-2 text-sm rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                        placeholder="Search..."
                        value={resourceSearch}
                        onChange={(e) => setResourceSearch(e.target.value)}
                      />
                    </div>

                    <select
                      className="px-4 py-2 text-sm rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                      value={resourceTypeFilter}
                      onChange={(e) => setResourceTypeFilter(e.target.value)}
                    >
                      {RESOURCE_TYPES.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>

                    <select
                      className="px-4 py-2 text-sm rounded-xl border-2 border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 outline-none transition-all"
                      value={resourceStatusFilter}
                      onChange={(e) => setResourceStatusFilter(e.target.value)}
                    >
                      {RESOURCE_STATUS.map(status => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : filteredResources.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No resources found"
                  description="Try adjusting your filters to see more resources."
                />
              ) : (
                <div className="space-y-4">
                  {filteredResources.map((r, idx) => (
                    <FadeIn key={r._id} delay={idx * 60}>
                      <div className="group bg-white rounded-2xl border border-green-100
                        shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                        <div className={`h-1 w-full bg-gradient-to-r ${
                          r.status === 'approved'
                            ? 'from-emerald-400 to-green-500'
                            : r.status === 'rejected'
                            ? 'from-rose-400 to-pink-500'
                            : 'from-amber-400 to-orange-500'
                        }`} />

                        <div className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-start gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                  r.type === 'past_paper'
                                    ? 'bg-amber-50 text-amber-600'
                                    : r.type === 'slide'
                                    ? 'bg-cyan-50 text-cyan-600'
                                    : 'bg-emerald-50 text-emerald-600'
                                }`}>
                                  <FileText size={18} />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-display font-bold text-green-900 leading-snug text-[15px]">
                                    {r.title}
                                  </h3>
                                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100">
                                      {r.module}
                                    </span>
                                    <span className="text-xs text-green-500">{r.faculty}</span>
                                    <span className="w-1 h-1 rounded-full bg-green-300" />
                                    <span className="text-xs text-green-500">Year {r.year}</span>
                                    <span className="w-1 h-1 rounded-full bg-green-300" />
                                    <span className={`text-xs font-semibold ${
                                      r.status === 'approved'
                                        ? 'text-emerald-600'
                                        : r.status === 'rejected'
                                        ? 'text-rose-600'
                                        : 'text-amber-600'
                                    }`}>
                                      {r.status}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-3 pl-13">
                                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg ${
                                  r.type === 'past_paper'
                                    ? 'bg-amber-50 text-amber-600 border border-amber-200'
                                    : r.type === 'slide'
                                    ? 'bg-cyan-50 text-cyan-600 border border-cyan-200'
                                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                }`}>
                                  {r.type?.replace('_', ' ')}
                                </span>

                                {r.isPremium ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
                                    <Lock size={10} /> LKR {r.price}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-green-50 text-green-600 border border-green-200">
                                    Free
                                  </span>
                                )}

                                <span className="text-xs text-green-400">
                                  by {r.uploader?.name}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2 shrink-0">
                              <button
                                onClick={() => setEditingResource(r)}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white text-xs font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <Edit size={14} /> Edit
                              </button>

                              {r.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => updateResourceStatus(r._id, 'approved')}
                                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                                  >
                                    <CheckCircle size={14} /> Approve
                                  </button>

                                  <button
                                    onClick={() => updateResourceStatus(r._id, 'rejected')}
                                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 hover:-translate-y-0.5 transition-all duration-300"
                                  >
                                    <XCircle size={14} /> Reject
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() => verifyResource(r._id)}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-amber-200 text-amber-600 text-xs font-semibold hover:bg-amber-50 hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <Star size={14} /> Verify
                              </button>

                              <button
                                onClick={() => deleteResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border-2 border-green-200 text-green-400 text-xs hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-300"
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

          {/* PENDING RESOURCES TAB */}
          {tab === 'pending' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-amber-500" />
                    <h2 className="font-display font-bold text-green-900">Pending Approval</h2>
                    {pendingResources.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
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
                  description="No pending resources to review."
                />
              ) : (
                <div className="space-y-4">
                  {pendingResources.map((r, idx) => (
                    <FadeIn key={r._id} delay={idx * 80}>
                      <div className="group bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                        <div className="h-1 w-full bg-gradient-to-r from-amber-400 to-orange-500" />

                        <div className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                            <div className="flex-1 space-y-3">
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                                  <FileText size={18} className="text-amber-600" />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-display font-bold text-green-900 leading-snug text-[15px]">
                                    {r.title}
                                  </h3>
                                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100">
                                      {r.module}
                                    </span>
                                    <span className="text-xs text-green-500">{r.faculty}</span>
                                    <span className="w-1 h-1 rounded-full bg-green-300" />
                                    <span className="text-xs text-green-500">Year {r.year}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-3 pl-13">
                                <span className="text-xs text-green-400">
                                  by {r.uploader?.name} ({r.uploader?.email})
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2 shrink-0">
                              <button
                                onClick={() => setEditingResource(r)}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white text-xs font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <Edit size={14} /> Edit
                              </button>

                              <button
                                onClick={() => updateResourceStatus(r._id, 'approved')}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <CheckCircle size={14} /> Approve
                              </button>

                              <button
                                onClick={() => updateResourceStatus(r._id, 'rejected')}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <XCircle size={14} /> Reject
                              </button>

                              <button
                                onClick={() => verifyResource(r._id)}
                                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-amber-200 text-amber-600 text-xs font-semibold hover:bg-amber-50 hover:-translate-y-0.5 transition-all duration-300"
                              >
                                <Star size={14} /> Verify
                              </button>

                              <button
                                onClick={() => deleteResource(r._id)}
                                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border-2 border-green-200 text-green-400 text-xs hover:border-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all duration-300"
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

          {/* REPORTED QUESTIONS TAB - Keep existing code */}
          {tab === 'questions' && (
            <div className="space-y-4">
              <FadeIn>
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-rose-500" />
                  <h2 className="font-display font-bold text-green-900">Reported Questions</h2>
                  {reportedQuestions.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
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
                  description="The community is behaving well!"
                />
              ) : (
                <div className="space-y-4">
                  {reportedQuestions.map((q, idx) => {
                    const latestReport = Array.isArray(q.reports) && q.reports.length > 0
                      ? [...q.reports].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0]
                      : null;
                    const uniqueReporterCount = Array.isArray(q.reports)
                      ? new Set(q.reports.map((report) => report?.user?._id || report?.user).filter(Boolean)).size
                      : 0;

                    return (
                      <FadeIn key={q._id} delay={idx * 80}>
                        <div className="bg-white rounded-2xl border border-green-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                          <div className="h-1 w-full bg-gradient-to-r from-rose-400 to-pink-500" />

                          <div className="p-6">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center shrink-0">
                                    <MessageSquare size={18} className="text-rose-500" />
                                  </div>
                                  <div>
                                    <Link
                                      to={`/questions/${q._id}`}
                                      className="group inline-flex items-center gap-2 font-display font-bold text-green-900 leading-snug transition-colors hover:text-rose-600"
                                    >
                                      <span>{q.title || 'Untitled question'}</span>
                                      <Eye size={15} className="opacity-60 transition group-hover:opacity-100" />
                                    </Link>
                                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                      <span className="text-xs text-green-500">by {q.author?.name || 'Unknown user'}</span>
                                      <span className="w-1 h-1 rounded-full bg-green-300" />
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                                        <AlertTriangle size={10} />
                                        {q.reports?.length || 0} reports
                                      </span>
                                      <span className="text-xs text-green-500">{uniqueReporterCount} unique reporters</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-4 text-sm text-green-700">
                                  <p className="font-semibold text-rose-700">Latest report</p>
                                  <p className="mt-1 whitespace-pre-wrap">
                                    {latestReport?.reason || 'No reason provided'}
                                  </p>
                                  <p className="mt-2 text-xs text-green-500">
                                    Reported by {latestReport?.user?.name || 'Unknown'} on {formatDateTime(latestReport?.createdAt)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex gap-2 shrink-0">
                                <Link
                                  to={`/questions/${q._id}`}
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
                                <button
                                  onClick={() => moderateQuestion(q._id, 'deleted')}
                                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border-2 border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 hover:-translate-y-0.5 transition-all duration-300"
                                >
                                  <XCircle size={14} /> Remove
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

          {/* USERS TAB - Keep existing code */}
          {tab === 'users' && (
            <div className="space-y-6">
              <FadeIn>
                <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100 px-6 py-10 text-center shadow-sm sm:px-10">
                  <div className="absolute inset-0 opacity-40"
                    style={{
                      backgroundImage: 'radial-gradient(circle at top, rgba(148, 163, 184, 0.12), transparent 45%)',
                    }}
                  />
                  <div className="relative space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      <Users size={13} className="text-slate-400" />
                      Team directory
                    </div>
                    <div className="space-y-3">
                      <h2 className="text-4xl font-display font-extrabold tracking-tight text-slate-700 sm:text-5xl">
                        User Management
                      </h2>
                      <p className="mx-auto max-w-3xl text-base text-slate-500 sm:text-lg">
                        Manage all users in one place. Control access, assign roles, and monitor the member base.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <div className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                        {userSummary.active} active users
                      </div>
                      <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600">
                        {userSummary.admins} admins
                      </div>
                      <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600">
                        {userSummary.total} total accounts
                      </div>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="rounded-3xl border border-slate-200 bg-white p-4 animate-pulse">
                      <div className="mb-4 flex items-center gap-4">
                        <div className="h-11 w-11 rounded-full bg-slate-100" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-32 rounded bg-slate-100" />
                          <div className="h-3 w-48 rounded bg-slate-100" />
                        </div>
                        <div className="h-10 w-28 rounded-full bg-slate-100" />
                      </div>
                      <div className="h-12 rounded-2xl bg-slate-50" />
                    </div>
                  ))}
                </div>
              ) : filteredUsers.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No users found"
                  description="Try changing the search or filters."
                />
              ) : (
                <FadeIn delay={100}>
                  <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_25px_80px_-40px_rgba(15,23,42,0.35)]">
                    <div className="border-b border-slate-200 bg-slate-50/80 p-4 sm:p-6">
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                        <div className="grid flex-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1.4fr)_180px_180px_180px]">
                          <div className="relative">
                            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              className="w-full rounded-full border border-slate-300 bg-white py-3 pl-12 pr-4 text-sm text-slate-700 placeholder-slate-400 shadow-sm outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-200/70"
                              placeholder="Search"
                              value={searchUser}
                              onChange={(e) => setSearchUser(e.target.value)}
                            />
                          </div>

                          <label className="relative">
                            <Users size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <select
                              className="w-full appearance-none rounded-full border border-slate-300 bg-white py-3 pl-12 pr-11 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-200/70"
                              value={userRoleFilter}
                              onChange={(e) => setUserRoleFilter(e.target.value)}
                            >
                              <option value="all">Role</option>
                              <option value="admin">Admin</option>
                              <option value="student">Student</option>
                            </select>
                            <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                          </label>

                          <label className="relative">
                            <Activity size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <select
                              className="w-full appearance-none rounded-full border border-slate-300 bg-white py-3 pl-12 pr-11 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-200/70"
                              value={userStatusFilter}
                              onChange={(e) => setUserStatusFilter(e.target.value)}
                            >
                              <option value="all">Status</option>
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>
                            <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                          </label>

                          <label className="relative">
                            <CalendarDays size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <select
                              className="w-full appearance-none rounded-full border border-slate-300 bg-white py-3 pl-12 pr-11 text-sm text-slate-700 shadow-sm outline-none transition focus:border-slate-500 focus:ring-4 focus:ring-slate-200/70"
                              value={userDateFilter}
                              onChange={(e) => setUserDateFilter(e.target.value)}
                            >
                              <option value="all">Date</option>
                              <option value="30d">Last 30 days</option>
                              <option value="365d">Last year</option>
                            </select>
                            <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                          </label>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={exportUsers}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
                          >
                            <Download size={16} />
                            Export
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <div className="min-w-[1080px]">
                        <div className="grid grid-cols-[2.1fr_2.3fr_1.5fr_1.25fr_1.2fr_1.55fr_1.45fr_1.2fr] items-center gap-4 bg-slate-700 px-6 py-4 text-sm font-semibold text-slate-100">
                          <div>Full Name</div>
                          <div>Email</div>
                          <div>Username</div>
                          <div>Status</div>
                          <div>Role</div>
                          <div>Joined Date</div>
                          <div>Last Active</div>
                          <div className="text-right">Actions</div>
                        </div>

                        {paginatedUsers.map((u, idx) => {
                          const statusClasses = u.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600';
                          const username = u.email?.split('@')[0] || 'member';

                          return (
                            <div
                              key={u._id}
                              className={`grid grid-cols-[2.1fr_2.3fr_1.5fr_1.25fr_1.2fr_1.55fr_1.45fr_1.2fr] items-center gap-4 px-6 py-4 text-[15px] text-slate-600 transition hover:bg-slate-50 ${
                                idx !== paginatedUsers.length - 1 ? 'border-b border-slate-200' : ''
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm ${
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
                              <div className="truncate text-slate-500">{username}</div>
                              <div>
                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses}`}>
                                  {u.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                              <div>
                                <select
                                  value={u.role}
                                  onChange={(e) => changeUserRole(u._id, e.target.value)}
                                  className="w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium capitalize text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
                                >
                                  <option value="student">Student</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </div>
                              <div>{formatUserDate(u.createdAt)}</div>
                              <div>{formatRelativeDate(u.updatedAt || u.createdAt)}</div>
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => toggleUser(u._id)}
                                  className={`inline-flex items-center rounded-full px-3 py-2 text-xs font-semibold transition ${
                                    u.isActive
                                      ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  }`}
                                >
                                  {u.isActive ? 'Disable' : 'Enable'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 border-t border-slate-200 px-6 py-5 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-semibold text-slate-700">Rows per page</span>
                        <label className="relative">
                          <select
                            value={userRowsPerPage}
                            onChange={(e) => setUserRowsPerPage(Number(e.target.value))}
                            className="appearance-none rounded-full border border-slate-300 bg-white py-2 pl-4 pr-10 font-semibold text-slate-700 outline-none transition focus:border-slate-500"
                          >
                            {[5, 10, 15, 20].map((count) => (
                              <option key={count} value={count}>{count}</option>
                            ))}
                          </select>
                          <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </label>
                        <span>
                          of <span className="font-semibold text-slate-700">{filteredUsers.length}</span> rows
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <button
                          onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                          disabled={userPage === 1}
                          className="rounded-full border border-slate-200 px-3 py-2 font-semibold text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ‹
                        </button>
                        {visibleUserPages[0] > 1 && (
                          <>
                            <button
                              onClick={() => setUserPage(1)}
                              className="rounded-full border border-slate-200 px-3 py-2 font-semibold text-slate-500 transition hover:bg-slate-50"
                            >
                              1
                            </button>
                            {visibleUserPages[0] > 2 && <span className="px-1 text-slate-400">…</span>}
                          </>
                        )}
                        {visibleUserPages.map((page) => (
                          <button
                            key={page}
                            onClick={() => setUserPage(page)}
                            className={`rounded-full px-4 py-2 font-semibold transition ${
                              page === userPage
                                ? 'bg-slate-700 text-white'
                                : 'border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                        {visibleUserPages[visibleUserPages.length - 1] < userTotalPages && (
                          <>
                            {visibleUserPages[visibleUserPages.length - 1] < userTotalPages - 1 && (
                              <span className="px-1 text-slate-400">…</span>
                            )}
                            <button
                              onClick={() => setUserPage(userTotalPages)}
                              className="rounded-full border border-slate-200 px-3 py-2 font-semibold text-slate-500 transition hover:bg-slate-50"
                            >
                              {userTotalPages}
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
                          disabled={userPage === userTotalPages}
                          className="rounded-full border border-slate-200 px-3 py-2 font-semibold text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          ›
                        </button>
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
