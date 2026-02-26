import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { User, Award, Download, ShoppingBag, Star } from 'lucide-react';

const BADGE_INFO = {
  'First Upload': '📁', 'Top Contributor': '🏆', 'Answer Expert': '💡',
  'Helpful': '👍', 'Verified Uploader': '✅',
};

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [history, setHistory] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', faculty: user?.faculty || '', year: user?.year || 1 });
  const [activeTab, setActiveTab] = useState('purchases');

  useEffect(() => {
    if (activeTab === 'purchases') {
      axios.get('/api/cart/history').then(res => setHistory(res.data.transactions)).catch(() => {});
    }
  }, [activeTab]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('/api/auth/me', form);
      setUser(prev => ({ ...prev, ...res.data.user }));
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
  };

  const level = Math.floor((user?.points || 0) / 100) + 1;
  const levelProgress = ((user?.points || 0) % 100);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Profile Card */}
      <div className="card p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-ink-600 rounded-2xl flex items-center justify-center text-2xl font-bold text-ink-100">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-ink-100">{user?.name}</h1>
              <p className="text-ink-500 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="badge bg-ink-700 text-ink-300">{user?.faculty || 'No faculty'}</span>
                <span className="badge bg-ink-800 text-ink-400">Year {user?.year}</span>
                {user?.role === 'admin' && <span className="badge bg-amber-500/10 text-amber-400">Admin</span>}
              </div>
            </div>
          </div>
          <button onClick={() => setEditing(!editing)} className="btn-secondary text-sm">
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing && (
          <form onSubmit={handleUpdate} className="space-y-3 pt-2 border-t border-ink-800">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-ink-400 text-sm mb-1">Name</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-ink-400 text-sm mb-1">Faculty</label>
                <input className="input" value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn-primary text-sm py-2">Save Changes</button>
          </form>
        )}

        {/* Points & Level */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center">
            <div className="text-2xl font-display font-bold text-ink-100">{user?.points || 0}</div>
            <div className="text-ink-500 text-sm">Total Points</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-display font-bold text-amber-400">Lv.{level}</div>
            <div className="text-ink-500 text-sm">Level</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-display font-bold text-emerald-400">{user?.badges?.length || 0}</div>
            <div className="text-ink-500 text-sm">Badges</div>
          </div>
        </div>

        {/* Level Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-ink-500">
            <span>Level {level}</span>
            <span>{levelProgress}/100 pts to Level {level+1}</span>
          </div>
          <div className="h-2 bg-ink-800 rounded-full">
            <div className="h-full bg-ink-500 rounded-full transition-all" style={{ width: `${levelProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Badges */}
      {user?.badges?.length > 0 && (
        <div className="card p-5 space-y-3">
          <h2 className="font-display font-semibold text-ink-100 flex items-center gap-2"><Award size={16} /> Badges</h2>
          <div className="flex flex-wrap gap-3">
            {user.badges.map((b, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 bg-ink-800/60 rounded-xl text-sm">
                <span>{BADGE_INFO[b.name] || '🎖️'}</span>
                <span className="text-ink-200">{b.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div>
        <div className="flex border-b border-ink-800 mb-4">
          {['purchases', 'resources'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-medium capitalize transition-all border-b-2 -mb-px ${activeTab === tab ? 'border-ink-400 text-ink-200' : 'border-transparent text-ink-500 hover:text-ink-300'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'purchases' && (
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-10 text-ink-500">
                <ShoppingBag size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No purchases yet</p>
              </div>
            ) : history.map(tx => (
              <div key={tx._id} className="card p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium text-ink-100">{tx.resource?.title || 'Resource'}</div>
                  <div className="text-xs text-ink-500 mt-0.5">TX: <span className="font-mono">{tx.transactionId}</span></div>
                  <div className="text-xs text-ink-500">{new Date(tx.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-ink-200 font-medium">LKR {tx.amount}</div>
                  {tx.resource?.fileUrl && (
                    <a href={tx.resource.fileUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-ink-400 hover:text-ink-200">
                      <Download size={11} /> Download
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="space-y-3">
            {user?.purchasedResources?.length === 0 ? (
              <div className="text-center py-10 text-ink-500 text-sm">No purchased resources</div>
            ) : user?.purchasedResources?.map(r => (
              <Link key={r._id || r} to={`/resources/${r._id || r}`} className="card card-hover p-4 block">
                <div className="font-medium text-ink-100">{r.title || 'Resource'}</div>
                {r.module && <div className="text-ink-500 text-sm mt-0.5">{r.module} · {r.type?.replace('_', ' ')}</div>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
