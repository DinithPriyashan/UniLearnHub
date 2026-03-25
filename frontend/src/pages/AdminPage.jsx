import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Shield, Users, BookOpen, MessageSquare, CheckCircle, XCircle, BarChart2, Star, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0d9488', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
const ttStyle = { background: '#fff', border: '1px solid #d1fae5', color: '#065f46', fontSize: 12, borderRadius: 8 };

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');
  const [analytics, setAnalytics] = useState(null);
  const [pendingResources, setPendingResources] = useState([]);
  const [reportedQuestions, setReportedQuestions] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const timeAgo = (date) => {
    const now = new Date();
    const past = new Date(date);
    const diff = Math.floor((now - past) / 1000);

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  useEffect(() => {
    if (tab === 'dashboard') {
      axios
        .get('/api/analytics/admin')
        .then((res) => setAnalytics(res.data))
        .catch(() => {});
    } else if (tab === 'resources') {
      setLoading(true);
      axios
        .get('/api/admin/resources/pending')
        .then((res) => setPendingResources(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'questions') {
      setLoading(true);
      axios
        .get('/api/admin/questions/reported')
        .then((res) => setReportedQuestions(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === 'users') {
      setLoading(true);
      axios
        .get('/api/admin/users')
        .then((res) => setUsers(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [tab]);

  const updateResourceStatus = async (id, status) => {
    await axios.put(`/api/admin/resources/${id}/status`, { status });
    setPendingResources((p) => p.filter((r) => r._id !== id));
    toast.success(`Resource ${status}`);
  };

  const verifyResource = async (id) => {
    await axios.put(`/api/admin/resources/${id}/verify`);
    toast.success('Resource verified!');
  };

  const deleteResource = async (id) => {
    if (!confirm('Delete this resource?')) return;
    await axios.delete(`/api/admin/resources/${id}`);
    setPendingResources((p) => p.filter((r) => r._id !== id));
    toast.success('Deleted');
  };

  const moderateQuestion = async (id, status) => {
    await axios.put(`/api/admin/questions/${id}/status`, { status });
    setReportedQuestions((p) => p.filter((q) => q._id !== id));
    toast.success(`Question ${status}`);
  };

  const toggleUser = async (id) => {
    const res = await axios.put(`/api/admin/users/${id}/toggle`);
    setUsers((p) => p.map((u) => (u._id === id ? res.data.user : u)));
    toast.success('User updated');
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'resources', label: 'Pending Resources', icon: BookOpen },
    { id: 'questions', label: 'Reported Q&A', icon: MessageSquare },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <Shield size={20} className="text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-green-900">Admin Panel</h1>
          <p className="text-green-600 text-sm">Manage resources, users and platform integrity</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Dashboard */}
      {tab === 'dashboard' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'New Resources (7d)', val: analytics.recentActivity?.resources },
              { label: 'New Questions (7d)', val: analytics.recentActivity?.questions },
              { label: 'New Users (7d)', val: analytics.recentActivity?.users },
              { label: 'Revenue', val: `LKR ${analytics.revenue?.find((r) => r._id === 'success')?.total || 0}` },
            ].map(({ label, val }) => (
              <div key={label} className="card p-4 text-center bg-green-50">
                <div className="text-2xl font-display font-bold text-green-900">{val}</div>
                <div className="text-green-600 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {analytics.byType?.length > 0 && (
              <div className="card p-5 space-y-3">
                <h3 className="font-display font-semibold text-green-900">Resources by Type</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={analytics.byType.map((t) => ({
                      name: t._id?.replace('_', ' '),
                      count: t.count,
                      downloads: t.downloads,
                    }))}
                  >
                    <XAxis dataKey="name" tick={{ fill: '#065f46', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#065f46', fontSize: 11 }} />
                    <Tooltip contentStyle={ttStyle} />
                    <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {analytics.users?.length > 0 && (
              <div className="card p-5 space-y-3">
                <h3 className="font-display font-semibold text-green-900">Users by Role</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={analytics.users.map((u) => ({ name: u._id, value: u.count }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {analytics.users.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={ttStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pending Resources */}
      {tab === 'resources' && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-green-500 text-center py-10">Loading...</div>
          ) : pendingResources.length === 0 ? (
            <div className="text-center py-10 text-green-500">No pending resources</div>
          ) : (
            pendingResources.map((r) => (
              <div key={r._id} className="card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <h3 className="font-medium text-green-900">{r.title}</h3>
                    <p className="text-green-600 text-sm mt-0.5">
                      {r.faculty} · {r.module} · Year {r.year}
                    </p>
                    <p className="text-green-500 text-xs mt-0.5">
                      by {r.uploader?.name} ({r.uploader?.email})
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      onClick={() => updateResourceStatus(r._id, 'approved')}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-sm"
                    >
                      <CheckCircle size={13} /> Approve
                    </button>

                    <button
                      onClick={() => updateResourceStatus(r._id, 'rejected')}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-sm"
                    >
                      <XCircle size={13} /> Reject
                    </button>

                    <button
                      onClick={() => verifyResource(r._id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 text-sm"
                    >
                      <Star size={13} /> Verify
                    </button>

                    <button
                      onClick={() => deleteResource(r._id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-500 text-sm"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="text-xs text-green-500">
                  {r.type?.replace('_', ' ')} · {r.isPremium ? `Premium LKR ${r.price}` : 'Free'} ·{' '}
                  {r.reports?.length || 0} reports
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reported Questions */}
      {tab === 'questions' && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-green-500 text-center py-10">Loading...</div>
          ) : reportedQuestions.length === 0 ? (
            <div className="text-center py-10 text-green-500">No reported questions</div>
          ) : (
            reportedQuestions.map((q) => (
              <div key={q._id} className="card p-5 space-y-3">
                <h3 className="font-medium text-green-900">{q.title}</h3>
                <p className="text-green-500 text-sm">
                  by {q.author?.name} · {q.reports?.length} reports
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => moderateQuestion(q._id, 'active')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm"
                  >
                    <CheckCircle size={13} /> Keep
                  </button>

                  <button
                    onClick={() => moderateQuestion(q._id, 'removed')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-sm"
                  >
                    <XCircle size={13} /> Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Users */}
      {tab === 'users' && (
        <div className="card divide-y divide-green-100">
          {loading ? (
            <div className="text-green-500 text-center py-10">Loading...</div>
          ) : (
            users.map((u) => (
              <div key={u._id} className="flex items-center justify-between p-4 gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-teal-100 rounded-xl flex items-center justify-center font-bold text-teal-700">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium text-green-900 text-sm">{u.name}</div>
                    <div className="text-green-500 text-xs">{u.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="badge bg-green-50 text-green-700">{u.role}</span>
                  <span className="text-green-500 text-xs">{u.points} pts</span>
                  <button
                    onClick={() => toggleUser(u._id)}
                    className={`badge cursor-pointer transition-all ${
                      u.isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}