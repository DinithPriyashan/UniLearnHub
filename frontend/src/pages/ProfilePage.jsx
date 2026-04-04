import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Download, ShoppingBag, Award } from 'lucide-react';
import Confetti from 'react-confetti';

const BADGE_ICON = { 'First Upload':'📁','Top Contributor':'🏆','Answer Expert':'💡','Helpful':'👍','Verified Uploader':'✅' };

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [history, setHistory]   = useState([]);
  const [editing, setEditing]   = useState(false);
  const [activeTab, setActiveTab] = useState('purchases');
  const [form, setForm] = useState({ name:user?.name||'', faculty:user?.faculty||'', year:user?.year||1 });
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (activeTab === 'purchases') {
      axios.get('/api/cart/history').then(res => setHistory(res.data.transactions)).catch(() => {});
    }
  }, [activeTab]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('celebrate') === 'true') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
      navigate('/profile', { replace: true });
    }
  }, [location, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('/api/auth/me', form);
      setUser(prev => ({ ...prev, ...res.data.user }));
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
  };

  const level         = Math.floor((user?.points||0)/100) + 1;
  const levelProgress = (user?.points||0) % 100;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {showConfetti && <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={500} />}

      {/* Profile card */}
      <div className="card p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white
              ${user?.role==='admin' ? 'bg-amber-500' : 'bg-teal-600'}`}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-green-900">{user?.name}</h1>
              <p className="text-green-600 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="badge bg-teal-50 text-teal-700">{user?.faculty||'No faculty'}</span>
                <span className="badge bg-green-50 text-green-700">Year {user?.year}</span>
                {user?.role==='admin' && <span className="badge bg-amber-100 text-amber-700">Admin</span>}
              </div>
            </div>
          </div>
          <button onClick={() => setEditing(!editing)} className="btn-secondary text-sm">
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing && (
          <form onSubmit={handleUpdate} className="space-y-3 pt-2 border-t border-green-100">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-green-700 text-sm mb-1">Name</label>
                <input className="input" value={form.name} onChange={e => setForm({...form,name:e.target.value})} />
              </div>
              <div>
                <label className="block text-green-700 text-sm mb-1">Faculty</label>
                <input className="input" value={form.faculty} onChange={e => setForm({...form,faculty:e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn-primary text-sm py-2">Save Changes</button>
          </form>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center p-3 bg-teal-50 rounded-xl">
            <div className="text-2xl font-display font-bold text-teal-700">{user?.points||0}</div>
            <div className="text-teal-600 text-sm">Total Points</div>
          </div>
          <div className="text-center p-3 bg-amber-50 rounded-xl">
            <div className="text-2xl font-display font-bold text-amber-600">Lv.{level}</div>
            <div className="text-amber-600 text-sm">Level</div>
          </div>
          <div className="text-center p-3 bg-emerald-50 rounded-xl">
            <div className="text-2xl font-display font-bold text-emerald-600">{user?.badges?.length||0}</div>
            <div className="text-emerald-600 text-sm">Badges</div>
          </div>
        </div>

        {/* Level progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-green-600">
            <span>Level {level}</span>
            <span>{levelProgress}/100 pts to Level {level+1}</span>
          </div>
          <div className="h-2 bg-green-100 rounded-full">
            <div className="h-full bg-teal-600 rounded-full transition-all" style={{ width:`${levelProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Badges */}
      {user?.badges?.length > 0 && (
        <div className="card p-5 space-y-3">
          <h2 className="font-display font-semibold text-green-900 flex items-center gap-2">
            <Award size={16} className="text-amber-500" /> Badges
          </h2>
          <div className="flex flex-wrap gap-3">
            {user.badges.map((b,i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl text-sm">
                <span>{BADGE_ICON[b.name]||'🎖️'}</span>
                <span className="text-amber-800">{b.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div>
        <div className="flex border-b border-green-200 mb-4">
          {['purchases','resources'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 text-sm font-medium capitalize transition-all border-b-2 -mb-px
                ${activeTab===tab ? 'border-teal-600 text-teal-700' : 'border-transparent text-green-500 hover:text-green-700'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab==='purchases' && (
          <div className="space-y-3">
            {history.length===0 ? (
              <div className="text-center py-10 text-green-500">
                <ShoppingBag size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No purchases yet</p>
              </div>
            ) : history.map(tx => (
              <div key={tx._id} className="card p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium text-green-900">{tx.resource?.title||'Resource'}</div>
                  <div className="text-xs text-green-500 mt-0.5">
                    TX: <span className="font-mono">{tx.transactionId}</span>
                  </div>
                  <div className="text-xs text-green-500">{new Date(tx.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-green-800 font-medium">LKR {tx.amount}</div>
                  {tx.resource?.fileUrl && (
                    <a href={tx.resource.fileUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700">
                      <Download size={11} /> Download
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab==='resources' && (
          <div className="space-y-3">
            {user?.purchasedResources?.length===0 ? (
              <div className="text-center py-10 text-green-500 text-sm">No purchased resources</div>
            ) : user?.purchasedResources?.map(r => (
              <Link key={r._id||r} to={`/resources/${r._id||r}`} className="card card-hover p-4 block">
                <div className="font-medium text-green-900">{r.title||'Resource'}</div>
                {r.module && <div className="text-green-600 text-sm mt-0.5">{r.module} · {r.type?.replace('_',' ')}</div>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
