import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Download, ShoppingBag, Award, Edit3, X, Save,
  Star, Zap, TrendingUp, BookOpen, Crown, Shield,
  ChevronRight, Calendar, Hash, User, Mail, GraduationCap,
  Sparkles, Trophy, Target
} from 'lucide-react';

const BADGE_CONFIG = {
  'First Upload': {
    icon: '📁',
    color: 'from-blue-400 to-indigo-500',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
  },
  'Top Contributor': {
    icon: '🏆',
    color: 'from-amber-400 to-orange-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
  },
  'Answer Expert': {
    icon: '💡',
    color: 'from-yellow-400 to-amber-500',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-700',
  },
  Helpful: {
    icon: '👍',
    color: 'from-green-400 to-emerald-500',
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-700',
  },
  'Verified Uploader': {
    icon: '✅',
    color: 'from-emerald-400 to-teal-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
  },
};

const LEVEL_TITLES = [
  'Newcomer',
  'Learner',
  'Scholar',
  'Expert',
  'Master',
  'Legend',
  'Grandmaster',
];

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [history, setHistory] = useState([]);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('purchases');
  const [form, setForm] = useState({
    name: user?.name || '',
    faculty: user?.faculty || '',
    year: user?.year || 1,
  });

  useEffect(() => {
    setForm({
      name: user?.name || '',
      faculty: user?.faculty || '',
      year: user?.year || 1,
    });
  }, [user]);

  useEffect(() => {
    if (activeTab === 'purchases') {
      axios
        .get('/api/cart/history')
        .then((res) => setHistory(res.data.transactions || []))
        .catch(() => setHistory([]));
    }
  }, [activeTab]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('/api/auth/me', form);
      setUser((prev) => ({ ...prev, ...res.data.user }));
      setEditing(false);
      toast.success('Profile updated');
    } catch {
      toast.error('Update failed');
    }
  };

  const level = Math.floor((user?.points || 0) / 100) + 1;
  const levelProgress = (user?.points || 0) % 100;
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return (
    <div className="min-h-[80vh]">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700" />
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-10 left-[10%] w-32 h-32 rounded-full bg-white/20 blur-2xl" />
            <div className="absolute top-20 right-[15%] w-48 h-48 rounded-full bg-white/15 blur-3xl" />
            <div className="absolute bottom-0 left-[40%] w-64 h-32 rounded-full bg-white/10 blur-3xl" />
          </div>
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-24">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative group">
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center text-4xl font-bold text-white shadow-2xl transition-all duration-500 ${
                  user?.role === 'admin'
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                    : 'bg-gradient-to-br from-white/20 to-white/5'
                } backdrop-blur-sm border-2 border-white/20`}
              >
                {user?.name?.[0]?.toUpperCase()}
              </div>

              <div className="absolute -bottom-2 -right-2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold shadow-lg border-2 border-white">
                <Zap size={10} className="fill-white" />
                Lv.{level}
              </div>

              {user?.role === 'admin' && (
                <div className="absolute -top-2 -left-2 flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 shadow-lg border-2 border-white">
                  <Crown size={14} className="text-white fill-white" />
                </div>
              )}
            </div>

            <div className="flex-1 text-white">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-3xl sm:text-4xl font-display font-bold">{user?.name}</h1>
                {user?.role === 'admin' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-100 text-xs font-semibold backdrop-blur-sm">
                    <Shield size={12} /> Admin
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 mt-2 text-white/70">
                <Mail size={14} />
                <span className="text-sm">{user?.email}</span>
              </div>

              <div className="flex items-center gap-3 mt-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 text-sm font-medium">
                  <GraduationCap size={14} />
                  {user?.faculty || 'No faculty'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 text-sm font-medium">
                  <BookOpen size={14} />
                  Year {user?.year}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 text-sm font-medium">
                  <Trophy size={14} className="text-amber-300" />
                  {levelTitle}
                </span>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 ${
                editing
                  ? 'bg-red-400/20 text-red-100 border border-red-300/30 hover:bg-red-400/30'
                  : 'bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-sm'
              }`}
            >
              {editing ? (
                <>
                  <X size={16} /> Cancel
                </>
              ) : (
                <>
                  <Edit3 size={16} /> Edit Profile
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-16 relative z-10 pb-12 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'Total Points',
              value: user?.points || 0,
              icon: Star,
              gradient: 'from-teal-500 to-emerald-600',
            },
            {
              label: 'Current Level',
              value: `Level ${level}`,
              icon: Trophy,
              gradient: 'from-amber-500 to-orange-500',
            },
            {
              label: 'Badges Earned',
              value: user?.badges?.length || 0,
              icon: Award,
              gradient: 'from-violet-500 to-purple-600',
            },
            {
              label: 'Urgent Answers',
              value: user?.urgentAnswersCount || 0,
              icon: Zap,
              gradient: 'from-fuchsia-500 to-rose-500',
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-lg shadow-green-100/50 border border-green-100/60 p-4 sm:p-5 group hover:shadow-xl hover:shadow-green-100/60 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-md`}
                >
                  <stat.icon size={18} className="text-white" />
                </div>
                <TrendingUp
                  size={14}
                  className="text-green-300 group-hover:text-emerald-400 transition-colors"
                />
              </div>
              <div className="text-2xl sm:text-3xl font-display font-bold text-green-900">
                {stat.value}
              </div>
              <div className="text-green-500 text-xs sm:text-sm mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg shadow-green-100/50 border border-green-100/60 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-50">
                <Target size={18} className="text-emerald-600" />
              </div>
              <div>
                <h3 className="font-display font-bold text-green-900">Level Progress</h3>
                <p className="text-green-500 text-xs">Keep earning points to level up!</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-bold text-emerald-600">{levelProgress}/100</span>
              <p className="text-xs text-green-400">points to next level</p>
            </div>
          </div>

          <div className="relative">
            <div className="h-3 bg-green-50 rounded-full overflow-hidden border border-green-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-500 to-green-500 transition-all duration-1000 ease-out relative"
                style={{ width: `${levelProgress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-pulse" />
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                <Zap size={10} /> Level {level} — {levelTitle}
              </span>
              <span className="text-xs text-green-400 flex items-center gap-1">
                Level {level + 1} — {LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length - 1)]}
                <ChevronRight size={10} />
              </span>
            </div>
          </div>
        </div>

        {editing && (
          <div className="bg-white rounded-2xl shadow-lg shadow-green-100/50 border border-green-100/60 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-green-100">
              <h3 className="font-display font-bold text-green-800 flex items-center gap-2">
                <Edit3 size={16} className="text-emerald-500" />
                Edit Profile
              </h3>
            </div>

            <form onSubmit={handleUpdate} className="p-5 sm:p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-green-700 text-sm font-medium">
                    <User size={13} /> Name
                  </label>
                  <input
                    className="w-full px-4 py-3 rounded-xl border border-green-200 bg-green-50/30 text-green-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-green-700 text-sm font-medium">
                    <GraduationCap size={13} /> Faculty
                  </label>
                  <input
                    className="w-full px-4 py-3 rounded-xl border border-green-200 bg-green-50/30 text-green-900 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 transition-all"
                    value={form.faculty}
                    onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl font-semibold shadow-md shadow-emerald-200/50 hover:shadow-lg transition-all duration-300 active:scale-95"
                >
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {user?.badges?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg shadow-green-100/50 border border-green-100/60 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-amber-50/80 to-yellow-50/60 border-b border-amber-100/60">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-green-800 flex items-center gap-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-400 shadow-sm">
                    <Award size={16} className="text-white" />
                  </div>
                  Badges Collection
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                  {user.badges.length} earned
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {user.badges.map((b, i) => {
                  const config = BADGE_CONFIG[b.name] || {
                    icon: '🎖️',
                    color: 'from-gray-400 to-gray-500',
                    bg: 'bg-gray-50',
                    border: 'border-gray-200',
                    text: 'text-gray-700',
                  };

                  return (
                    <div
                      key={i}
                      className={`group relative ${config.bg} border ${config.border} rounded-xl p-4 hover:shadow-md transition-all duration-300 cursor-default`}
                    >
                      <div className="flex flex-col items-center text-center gap-2">
                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform duration-300`}
                        >
                          {config.icon}
                        </div>
                        <span className={`font-semibold text-sm ${config.text}`}>
                          {b.name}
                        </span>
                        {b.earnedAt && (
                          <span className="text-xs text-green-400 flex items-center gap-1">
                            <Calendar size={10} />
                            {new Date(b.earnedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg shadow-green-100/50 border border-green-100/60 overflow-hidden">
          <div className="flex border-b border-green-100">
            {[
              { key: 'purchases', label: 'Purchase History', icon: ShoppingBag },
              { key: 'resources', label: 'My Resources', icon: BookOpen },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold transition-all duration-300 border-b-2 -mb-px ${
                  activeTab === tab.key
                    ? 'border-emerald-500 text-emerald-700 bg-emerald-50/30'
                    : 'border-transparent text-green-400 hover:text-green-600 hover:bg-green-50/30'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === 'purchases' && (
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="text-center py-14 space-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">
                      <ShoppingBag size={32} className="text-green-300" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-green-800">No purchases yet</h3>
                      <p className="text-green-500 text-sm mt-1">
                        Your purchase history will appear here
                      </p>
                    </div>
                    <Link
                      to="/resources"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium text-sm shadow-md shadow-emerald-200/50 hover:shadow-lg transition-all duration-300"
                    >
                      <BookOpen size={16} />
                      Browse Resources
                    </Link>
                  </div>
                ) : (
                  history.map((tx) => (
                    <div
                      key={tx._id}
                      className="group flex items-center justify-between p-4 rounded-xl border border-green-100 hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-50/50 transition-all duration-300 bg-white"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-50 shrink-0 group-hover:from-emerald-200 group-hover:to-teal-100 transition-colors">
                          <ShoppingBag size={18} className="text-emerald-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-green-900 group-hover:text-emerald-700 transition-colors">
                            {tx.resource?.title || 'Resource'}
                          </h4>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1 text-xs text-green-400">
                              <Hash size={10} />
                              <span className="font-mono">
                                {tx.transactionId?.slice(0, 12)}...
                              </span>
                            </span>
                            <span className="flex items-center gap-1 text-xs text-green-400">
                              <Calendar size={10} />
                              {new Date(tx.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right space-y-1.5">
                        <div className="font-bold text-green-800 text-lg">LKR {tx.amount}</div>
                        {tx.resource?.fileUrl && (
                          <a
                            href={tx.resource.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-semibold hover:bg-emerald-100 hover:text-emerald-700 transition-all"
                          >
                            <Download size={12} />
                            Download
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="space-y-3">
                {!user?.purchasedResources?.length ? (
                  <div className="text-center py-14 space-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100">
                      <BookOpen size={32} className="text-green-300" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-green-800">No resources yet</h3>
                      <p className="text-green-500 text-sm mt-1">
                        Resources you purchase will appear here
                      </p>
                    </div>
                    <Link
                      to="/resources"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium text-sm shadow-md shadow-emerald-200/50 hover:shadow-lg transition-all duration-300"
                    >
                      <Sparkles size={16} />
                      Explore Resources
                    </Link>
                  </div>
                ) : (
                  user.purchasedResources.map((r) => (
                    <Link
                      key={r._id || r}
                      to={`/resources/${r._id || r}`}
                      className="group flex items-center justify-between p-4 rounded-xl border border-green-100 hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-50/50 transition-all duration-300 bg-white"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-teal-100 to-emerald-50 shrink-0 group-hover:from-teal-200 group-hover:to-emerald-100 transition-colors">
                          <BookOpen size={18} className="text-teal-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-green-900 group-hover:text-emerald-700 transition-colors">
                            {r.title || 'Resource'}
                          </h4>
                          {r.module && (
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-2 py-0.5 rounded-md bg-green-50 text-green-600 text-xs font-medium">
                                {r.module}
                              </span>
                              <span className="text-green-300 text-xs">·</span>
                              <span className="text-green-500 text-xs capitalize">
                                {r.type?.replace('_', ' ')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight
                        size={18}
                        className="text-green-300 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all"
                      />
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}