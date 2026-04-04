import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Shield, Users, BookOpen, MessageSquare, CheckCircle, XCircle,
  BarChart2, Star, Trash2, Edit2, Search, X, Save,
  ChevronLeft, ChevronRight, FileText, Lock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

// ─── Constants ────────────────────────────────────────────────────────────────

const COLORS = ['#0d9488','#10b981','#f59e0b','#ef4444','#8b5cf6'];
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
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between p-5 border-b border-green-100">
          <div className="flex items-center gap-2">
            <Edit2 size={18} className="text-teal-600" />
            <h2 className="font-display font-semibold text-green-900">Edit Resource</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-green-50 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Title *</label>
            <input className="input" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>

          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Description</label>
            <textarea className="input h-20 resize-none"
              value={form.description}
              onChange={e => set('description', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
              {TYPE_OPTS.map(t => <option key={t} value={t}>{t.replace('_',' ')}</option>)}
            </select>

            <select className="input" value={form.faculty} onChange={e => set('faculty', e.target.value)}>
              <option value="">Select</option>
              {FACULTY_OPTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
      <div className="h-3 w-2/3 bg-green-50 rounded-lg" />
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
      toast.error('Delete failed');
    } finally { setDeleting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.35)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
        <h2 className="font-display font-semibold text-green-900">Delete Resource</h2>
        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} disabled={deleting} className="btn-primary">
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
      <h3 className="text-xl font-display font-bold text-green-800">{title}</h3>
      <p className="text-green-500 text-sm max-w-sm mx-auto">{description}</p>
    </div>
  );
}


// ─── Main AdminPage ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const [tab, setTab] = useState('dashboard');
  const [analytics, setAnalytics] = useState(null);
  const [pendingResources, setPendingResources] = useState([]);

  // Q&A
  const [reportedQuestions, setReportedQuestions] = useState([]);
  const [users, setUsers] = useState([]);

  const [allResources, setAllResources] = useState([]);
  const [resTotal, setResTotal] = useState(0);
  const [resPages, setResPages] = useState(1);
  const [resPage, setResPage] = useState(1);
  const [resSearch, setResSearch] = useState('');
  const [resTypeFilter, setResTypeFilter] = useState('');
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [loading, setLoading] = useState(false);

  // ── Fetch per tab ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    if (tab === 'dashboard') {
      axios.get('/api/analytics/admin').then(r => setAnalytics(r.data));
    } else if (tab === 'pending') {
      axios.get('/api/admin/resources/pending').then(r => setPendingResources(r.data.resources));
    } else if (tab === 'questions') {
      axios.get('/api/admin/questions/reported').then(r => setReportedQuestions(r.data.questions));
    } else if (tab === 'users') {
      axios.get('/api/admin/users').then(r => setUsers(r.data.users));
    }
  }, [tab]);

  const fetchAllResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: resPage, limit: 15 };
      if (resSearch) params.search = resSearch;
      if (resTypeFilter) params.type = resTypeFilter;
      const r = await axios.get('/api/admin/resources/all', { params });
      setAllResources(r.data.resources);
      setResTotal(r.data.total);
      setResPages(r.data.pages);
    } catch {
      toast.error('Failed to load resources');
    } finally { setLoading(false); }
  }, [resPage, resSearch, resTypeFilter]);

  useEffect(() => {
    if (tab === 'manage') fetchAllResources();
  }, [tab, fetchAllResources]);

  const tabs = [
    { id:'dashboard', label:'Dashboard', icon: BarChart2 },
    { id:'manage', label:'Manage Resources', icon: FileText },
    { id:'pending', label:'Pending Approval', icon: BookOpen },
    { id:'questions', label:'Reported Q&A', icon: MessageSquare },
    { id:'users', label:'Users', icon: Users },
  ];

  const revenue = analytics?.revenue?.find(r => r._id === 'success')?.total || 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
          <Shield size={20} className="text-amber-600" />
        </div>
        <h1 className="text-2xl font-display font-bold text-green-900">Admin Panel</h1>
      </div>

      <div className="flex gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-xl ${tab === id ? 'bg-teal-600 text-white' : 'bg-white border'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {editTarget && (
        <EditModal
          resource={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={(u)=>setAllResources(p=>p.map(r=>r._id===u._id?u:r))}
        />
      )}

      {deleteTarget && (
        <DeleteConfirm
          resource={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={(id)=>setAllResources(p=>p.filter(r=>r._id!==id))}
        />
      )}

    </div>
  );
}
