import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Shield, Users, BookOpen, MessageSquare, CheckCircle, XCircle, BarChart2, Star, Trash2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3d65f5', '#10b981', '#f59e0b', '#f43f5e'];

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
      axios.get('/api/analytics/admin').then(res => setAnalytics(res.data)).catch(() => {});
    } else if (tab === 'resources') {
      setLoading(true);
      axios.get('/api/admin/resources/pending')
        .then(res => {
          setPendingResources(res.data.resources);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else if (tab === 'questions') {
      axios.get('/api/admin/questions/reported').then(res => setReportedQuestions(res.data.questions)).catch(() => {});
    } else if (tab === 'users') {
      axios.get('/api/admin/users').then(res => setUsers(res.data.users)).catch(() => {});
    }
  }, [tab]);

  const updateResourceStatus = async (id, status) => {
    try {
      await axios.put(`/api/admin/resources/${id}/status`, { status });
      setPendingResources(prev => prev.filter(r => r._id !== id));
      toast.success(`Resource ${status}`);
    } catch { toast.error('Failed'); }
  };

  const verifyResource = async (id) => {
    try {
      await axios.put(`/api/admin/resources/${id}/verify`);
      toast.success('Resource verified!');
    } catch { toast.error('Failed'); }
  };

  const deleteResource = async (id) => {
    if (!confirm('Delete this resource?')) return;
    try {
      await axios.delete(`/api/admin/resources/${id}`);
      setPendingResources(prev => prev.filter(r => r._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  const moderateQuestion = async (id, status) => {
    try {
      await axios.put(`/api/admin/questions/${id}/status`, { status });
      setReportedQuestions(prev => prev.filter(q => q._id !== id));
      toast.success(`Question ${status}`);
    } catch { toast.error('Failed'); }
  };

  const toggleUser = async (id) => {
    try {
      const res = await axios.put(`/api/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id === id ? res.data.user : u));
      toast.success('User updated');
    } catch { toast.error('Failed'); }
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
        <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
          <Shield size={20} className="text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-ink-100">Admin Panel</h1>
          <p className="text-ink-500 text-sm">Manage resources, users, and platform integrity</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium ${
              tab === id ? 'bg-ink-800 text-ink-100' : 'text-ink-400 hover:bg-ink-900'
            }`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'resources' && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-ink-500 text-center py-10">Loading...</div>
          ) : pendingResources.length === 0 ? (
            <div className="text-center py-10 text-ink-500">No pending resources</div>
          ) : pendingResources.map(r => {

            // ✅ FIXED URL HANDLING
            const fileUrl = r.fileUrl?.startsWith('http')
              ? r.fileUrl
              : `http://localhost:5000${r.fileUrl}`;

            return (
              <div key={r._id} className="card p-5 space-y-3">

                <div className="flex items-start justify-between gap-3">

                  <div className="flex items-start gap-4 flex-1">

                    {/* CLICKABLE PDF ICON */}
                    <div
                      onClick={() => {
                        if (fileUrl) {
                          window.open(fileUrl, '_blank');
                        } else {
                          toast.error('File not found');
                        }
                      }}
                      className="w-14 h-16 bg-ink-800 rounded-lg flex items-center justify-center cursor-pointer hover:bg-ink-700 transition"
                    >
                      <img src="/pdf-icon.png" alt="pdf" className="w-8 h-8 opacity-80" />
                    </div>

                    <div>
                      <h3 className="font-medium text-ink-100">{r.title}</h3>

                      <p className="text-ink-500 text-sm mt-0.5">
                        {r.faculty} · {r.module} · Year {r.year}
                      </p>

                      <p className="text-ink-500 text-xs mt-0.5">
                        by {r.uploader?.name} ({r.uploader?.email})
                      </p>

                      {/* TIME */}
                      <p className="text-ink-600 text-xs mt-1">
                        {timeAgo(r.createdAt)}
                      </p>
                    </div>

                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button onClick={() => updateResourceStatus(r._id, 'approved')}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-sm">
                      <CheckCircle size={13} /> Approve
                    </button>

                    <button onClick={() => updateResourceStatus(r._id, 'rejected')}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 text-sm">
                      <XCircle size={13} /> Reject
                    </button>

                    <button onClick={() => verifyResource(r._id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ink-700 text-ink-300 text-sm">
                      <Star size={13} /> Verify
                    </button>

                    <button onClick={() => deleteResource(r._id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-900/30 text-rose-500 text-sm">
                      <Trash2 size={13} />
                    </button>
                  </div>

                </div>

                <div className="text-xs text-ink-500">
                  {r.type?.replace('_', ' ')} · {r.isPremium ? `Premium LKR ${r.price}` : 'Free'} · {r.reports?.length || 0} reports
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}