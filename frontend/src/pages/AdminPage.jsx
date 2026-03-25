import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Shield, Users, BookOpen, MessageSquare, CheckCircle, XCircle,
  BarChart2, Star, Trash2, Edit2, Search, Filter, X, Save,
  ChevronLeft, ChevronRight, FileText, Lock, Unlock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS  = ['#0d9488','#10b981','#f59e0b','#ef4444','#8b5cf6'];
const ttStyle = { background:'#fff', border:'1px solid #d1fae5', color:'#065f46', fontSize:12, borderRadius:8 };

const TYPE_OPTS     = ['lecture_note','past_paper','slide','other'];
const FACULTY_OPTS  = ['Computing','Engineering','Science','Business','Medicine','Law','Arts & Humanities','Education'];
const STATUS_COLORS = { approved:'bg-emerald-50 text-emerald-700', pending:'bg-amber-50 text-amber-700', rejected:'bg-rose-50 text-rose-600' };

// ─── Edit Modal ───────────────────────────────────────────────────────────────
function EditModal({ resource, onClose, onSaved }) {
  const [form, setForm] = useState({
    title:       resource.title       || '',
    description: resource.description || '',
    type:        resource.type        || 'lecture_note',
    faculty:     resource.faculty     || '',
    year:        resource.year        || 1,
    semester:    resource.semester    || 1,
    module:      resource.module      || '',
    isPremium:   resource.isPremium   || false,
    price:       resource.price       || 0,
    status:      resource.status      || 'approved',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    if (!form.module.trim()) { toast.error('Module is required'); return; }
    setSaving(true);
    try {
      const res = await axios.put(`/api/admin/resources/${resource._id}`, form);
      toast.success('Resource updated successfully');
      onSaved(res.data.resource);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    // Backdrop
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-green-100">
          <div className="flex items-center gap-2">
            <Edit2 size={18} className="text-teal-600" />
            <h2 className="font-display font-semibold text-green-900">Edit Resource</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-green-50 rounded-lg transition-all text-green-500">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">

          {/* Title */}
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Title *</label>
            <input className="input" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>

          {/* Description */}
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Description</label>
            <textarea className="input h-20 resize-none" value={form.description}
              onChange={e => set('description', e.target.value)} />
          </div>

          {/* Type + Faculty */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Type *</label>
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                {TYPE_OPTS.map(t => (
                  <option key={t} value={t}>{t.replace('_',' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Faculty *</label>
              <select className="input" value={form.faculty} onChange={e => set('faculty', e.target.value)}>
                <option value="">Select</option>
                {FACULTY_OPTS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          {/* Year + Semester + Module */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Year</label>
              <select className="input" value={form.year} onChange={e => set('year', e.target.value)}>
                {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Semester</label>
              <select className="input" value={form.semester} onChange={e => set('semester', e.target.value)}>
                <option value={1}>Sem 1</option>
                <option value={2}>Sem 2</option>
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Module *</label>
              <input className="input" value={form.module} onChange={e => set('module', e.target.value)} />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Status</label>
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Premium toggle */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.isPremium}
                onChange={e => set('isPremium', e.target.checked)}
                className="w-4 h-4 accent-teal-600" />
              <span className="text-green-800 font-medium text-sm">Premium Resource</span>
            </label>
            {form.isPremium && (
              <div>
                <label className="block text-amber-700 text-sm mb-1">Price (LKR)</label>
                <input type="number" min="0" className="input border-amber-200 focus:border-amber-400"
                  value={form.price} onChange={e => set('price', e.target.value)} />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="btn-primary flex items-center gap-2">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────
function DeleteConfirm({ resource, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axios.delete(`/api/admin/resources/${resource._id}`);
      toast.success('Resource deleted');
      onDeleted(resource._id);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setDeleting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
            <Trash2 size={18} className="text-rose-600" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-green-900">Delete Resource</h2>
            <p className="text-green-600 text-sm">This action cannot be undone.</p>
          </div>
        </div>
        <div className="p-3 bg-green-50 rounded-xl text-sm text-green-700 border border-green-200">
          <span className="font-medium">"{resource.title}"</span>
          <div className="text-green-500 text-xs mt-0.5">{resource.module} · {resource.faculty}</div>
        </div>
        <p className="text-green-600 text-sm">
          The file will also be permanently removed from the server.
        </p>
        <div className="flex gap-3 justify-end pt-1">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={deleting}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium transition-all active:scale-95">
            <Trash2 size={14} />
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main AdminPage ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');

  // Dashboard
  const [analytics, setAnalytics] = useState(null);

  // Manage Resources
  const [allResources, setAllResources]   = useState([]);
  const [resTotal, setResTotal]           = useState(0);
  const [resPages, setResPages]           = useState(1);
  const [resPage, setResPage]             = useState(1);
  const [resSearch, setResSearch]         = useState('');
  const [resTypeFilter, setResTypeFilter] = useState('');
  const [editTarget, setEditTarget]       = useState(null);
  const [deleteTarget, setDeleteTarget]   = useState(null);

  // Pending
  const [pendingResources, setPendingResources] = useState([]);

  // Q&A
  const [reportedQuestions, setReportedQuestions] = useState([]);

  // Users
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);

  // ── Fetch per tab ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (tab === 'dashboard') {
      axios.get('/api/analytics/admin').then(r => setAnalytics(r.data)).catch(() => {});
    } else if (tab === 'pending') {
      setLoading(true);
      axios.get('/api/admin/resources/pending')
        .then(r => { setPendingResources(r.data.resources); setLoading(false); })
        .catch(() => setLoading(false));
    } else if (tab === 'questions') {
      axios.get('/api/admin/questions/reported').then(r => setReportedQuestions(r.data.questions)).catch(() => {});
    } else if (tab === 'users') {
      axios.get('/api/admin/users').then(r => setUsers(r.data.users)).catch(() => {});
    }
  }, [tab]);

  // ── Fetch all resources (manage tab) ──────────────────────────────────────
  const fetchAllResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: resPage, limit: 15 };
      if (resSearch)     params.search = resSearch;
      if (resTypeFilter) params.type   = resTypeFilter;
      const r = await axios.get('/api/admin/resources/all', { params });
      setAllResources(r.data.resources);
      setResTotal(r.data.total);
      setResPages(r.data.pages);
    } catch { toast.error('Failed to load resources'); }
    finally { setLoading(false); }
  }, [resPage, resSearch, resTypeFilter]);

  useEffect(() => {
    if (tab === 'manage') fetchAllResources();
  }, [tab, fetchAllResources]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const updateResourceStatus = async (id, status) => {
    try {
      await axios.put(`/api/admin/resources/${id}/status`, { status });
      setPendingResources(p => p.filter(r => r._id !== id));
      toast.success(`Resource ${status}`);
    } catch { toast.error('Failed'); }
  };

  const verifyResource = async (id) => {
    try {
      await axios.put(`/api/admin/resources/${id}/verify`);
      setPendingResources(p => p.map(r => r._id === id ? { ...r, isVerified: true } : r));
      toast.success('Resource verified!');
    } catch { toast.error('Failed'); }
  };

  const moderateQuestion = async (id, status) => {
    try {
      await axios.put(`/api/admin/questions/${id}/status`, { status });
      setReportedQuestions(p => p.filter(q => q._id !== id));
      toast.success(`Question ${status}`);
    } catch { toast.error('Failed'); }
  };

  const toggleUser = async (id) => {
    try {
      const res = await axios.put(`/api/admin/users/${id}/toggle`);
      setUsers(p => p.map(u => u._id === id ? res.data.user : u));
    } catch { toast.error('Failed'); }
  };

  // Called by EditModal after successful save
  const onResourceSaved = (updated) => {
    setAllResources(p => p.map(r => r._id === updated._id ? updated : r));
  };

  // Called by DeleteConfirm after successful delete
  const onResourceDeleted = (id) => {
    setAllResources(p => p.filter(r => r._id !== id));
    setResTotal(t => t - 1);
  };

  const tabs = [
    { id:'dashboard', label:'Dashboard',          icon: BarChart2     },
    { id:'manage',    label:'Manage Resources',   icon: FileText      },
    { id:'pending',   label:'Pending Approval',   icon: BookOpen      },
    { id:'questions', label:'Reported Q&A',       icon: MessageSquare },
    { id:'users',     label:'Users',              icon: Users         },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <Shield size={20} className="text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-green-900">Admin Panel</h1>
          <p className="text-green-600 text-sm">Manage resources, users and platform integrity</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all border
              ${tab === id
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* ── Dashboard ── */}
      {tab === 'dashboard' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label:'New Resources (7d)', val: analytics.recentActivity?.resources },
              { label:'New Questions (7d)', val: analytics.recentActivity?.questions },
              { label:'New Users (7d)',     val: analytics.recentActivity?.users     },
              { label:'Revenue',            val:`LKR ${analytics.revenue?.find(r=>r._id==='success')?.total||0}` },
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
                  <BarChart data={analytics.byType.map(t => ({ name: t._id?.replace('_',' '), count: t.count }))}>
                    <XAxis dataKey="name" tick={{ fill:'#065f46', fontSize:11 }} />
                    <YAxis tick={{ fill:'#065f46', fontSize:11 }} />
                    <Tooltip contentStyle={ttStyle} />
                    <Bar dataKey="count" fill="#0d9488" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {analytics.users?.length > 0 && (
              <div className="card p-5 space-y-3">
                <h3 className="font-display font-semibold text-green-900">Users by Role</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={analytics.users.map(u=>({ name:u._id, value:u.count }))}
                      cx="50%" cy="50%" outerRadius={70} dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}>
                      {analytics.users.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={ttStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Manage Resources (Edit + Delete) ── */}
      {tab === 'manage' && (
        <div className="space-y-4">

          {/* Search + filter bar */}
          <div className="card p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-400" />
              <input className="input pl-8 py-2 text-sm" placeholder="Search title or module..."
                value={resSearch}
                onChange={e => { setResSearch(e.target.value); setResPage(1); }} />
            </div>
            <select className="input py-2 text-sm w-40" value={resTypeFilter}
              onChange={e => { setResTypeFilter(e.target.value); setResPage(1); }}>
              <option value="">All Types</option>
              {TYPE_OPTS.map(t => <option key={t} value={t}>{t.replace('_',' ')}</option>)}
            </select>
            <span className="text-green-500 text-sm whitespace-nowrap">{resTotal} resources</span>
          </div>

          {/* Resource list */}
          {loading ? (
            <div className="space-y-3">
              {Array(5).fill(0).map((_,i) => <div key={i} className="card h-20 animate-pulse" />)}
            </div>
          ) : allResources.length === 0 ? (
            <div className="text-center py-16 text-green-500">
              <FileText size={40} className="mx-auto mb-3 opacity-30" />
              <p>No resources found</p>
            </div>
          ) : (
            <div className="card divide-y divide-green-100">
              {allResources.map(r => (
                <div key={r._id} className="flex items-center gap-4 p-4 hover:bg-green-50/50 transition-all">

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-green-900 text-sm truncate">{r.title}</span>
                      <span className={`badge text-xs ${STATUS_COLORS[r.status] || 'bg-green-50 text-green-600'}`}>
                        {r.status}
                      </span>
                      {r.isPremium && (
                        <span className="badge bg-amber-50 text-amber-700 text-xs flex items-center gap-1">
                          <Lock size={9} /> LKR {r.price}
                        </span>
                      )}
                      {r.isVerified && (
                        <span className="badge bg-emerald-50 text-emerald-700 text-xs flex items-center gap-1">
                          <CheckCircle size={9} /> Verified
                        </span>
                      )}
                    </div>
                    <div className="text-green-500 text-xs mt-0.5">
                      {r.type?.replace('_',' ')} · {r.module} · {r.faculty} · Year {r.year}
                      {r.uploader && <span> · by {r.uploader.name}</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setEditTarget(r)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-100 text-xs font-medium transition-all">
                      <Edit2 size={12} /> Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(r)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-xs font-medium transition-all">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {resPages > 1 && (
            <div className="flex justify-center items-center gap-2">
              <button onClick={() => setResPage(p => Math.max(1, p-1))} disabled={resPage===1}
                className="p-2 btn-secondary rounded-lg disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <span className="text-green-600 text-sm">Page {resPage} of {resPages}</span>
              <button onClick={() => setResPage(p => Math.min(resPages, p+1))} disabled={resPage===resPages}
                className="p-2 btn-secondary rounded-lg disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Pending Approval ── */}
      {tab === 'pending' && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-green-500 text-center py-10">Loading...</div>
          ) : pendingResources.length === 0 ? (
            <div className="text-center py-10 text-green-500">
              <CheckCircle size={36} className="mx-auto mb-2 opacity-40" />
              <p>No pending resources</p>
            </div>
          ) : pendingResources.map(r => (
            <div key={r._id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="font-medium text-green-900">{r.title}</h3>
                  <p className="text-green-600 text-sm mt-0.5">{r.faculty} · {r.module} · Year {r.year}</p>
                  <p className="text-green-500 text-xs mt-0.5">by {r.uploader?.name} ({r.uploader?.email})</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button onClick={() => updateResourceStatus(r._id,'approved')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-sm">
                    <CheckCircle size={13} /> Approve
                  </button>
                  <button onClick={() => updateResourceStatus(r._id,'rejected')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-sm">
                    <XCircle size={13} /> Reject
                  </button>
                  <button onClick={() => verifyResource(r._id)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 text-sm">
                    <Star size={13} /> Verify
                  </button>
                </div>
              </div>
              <div className="text-xs text-green-500">
                {r.type?.replace('_',' ')} · {r.isPremium ? `Premium LKR ${r.price}` : 'Free'} · {r.reports?.length||0} reports
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Reported Questions ── */}
      {tab === 'questions' && (
        <div className="space-y-3">
          {reportedQuestions.length === 0 ? (
            <div className="text-center py-10 text-green-500">
              <MessageSquare size={36} className="mx-auto mb-2 opacity-40" />
              <p>No reported questions</p>
            </div>
          ) : reportedQuestions.map(q => (
            <div key={q._id} className="card p-5 space-y-3">
              <h3 className="font-medium text-green-900">{q.title}</h3>
              <p className="text-green-500 text-sm">by {q.author?.name} · {q.reports?.length} report(s)</p>
              <div className="flex gap-2">
                <button onClick={() => moderateQuestion(q._id,'active')}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                  <CheckCircle size={13} /> Keep
                </button>
                <button onClick={() => moderateQuestion(q._id,'removed')}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-sm">
                  <XCircle size={13} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Users ── */}
      {tab === 'users' && (
        <div className="card divide-y divide-green-100">
          {users.length === 0 ? (
            <div className="text-center py-10 text-green-500">No users found</div>
          ) : users.map(u => (
            <div key={u._id} className="flex items-center justify-between p-4 gap-3 hover:bg-green-50/40 transition-all">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold
                  ${u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-teal-700'}`}>
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-green-900 text-sm">{u.name}</div>
                  <div className="text-green-500 text-xs">{u.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge bg-green-50 text-green-700 border border-green-200">{u.role}</span>
                <span className="text-green-500 text-xs hidden sm:block">{u.points} pts</span>
                <button onClick={() => toggleUser(u._id)}
                  className={`badge cursor-pointer text-xs border transition-all
                    ${u.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'}`}>
                  {u.isActive ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modals ── */}
      {editTarget && (
        <EditModal
          resource={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={onResourceSaved}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          resource={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={onResourceDeleted}
        />
      )}
    </div>
  );
}
