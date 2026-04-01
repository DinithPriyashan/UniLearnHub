import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Award } from 'lucide-react';
import Confetti from 'react-confetti';
import { toast } from 'react-hot-toast';

const rankIcon = (i) => ['🥇','🥈','🥉'][i] || `#${i+1}`;

export default function LeaderboardPage() {
  const [contributors, setContributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [category, setCategory] = useState('monthly');

  useEffect(() => {
    fetchData();
  }, [category]);

  const fetchData = () => {
    setLoading(true);

    axios.get(`/api/analytics/summary?type=${category}`)
      .then(res => {
        const data = res.data.topContributors || [];

        // 🔥 Split awarded & normal users
        const awarded = data
          .filter(u => u.badges?.length > 0)
          .sort((a,b) => b.points - a.points);

        const normal = data
          .filter(u => !u.badges?.length)
          .sort((a,b) => b.points - a.points);

        setContributors([...awarded, ...normal]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // 🎉 Celebration trigger
  const handleEarnPoints = () => {
    toast.success("🎉 +15 points! Great job!");
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">

      {/* 🎉 Confetti */}
      {showConfetti && <Confetti />}

      {/* Header */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-gradient-to-br from-amber-200 to-amber-100 rounded-2xl flex items-center justify-center mx-auto shadow">
          <Trophy size={30} className="text-amber-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">Leaderboard</h1>
        <p className="text-slate-500">Top contributors</p>
      </div>

      {/* 🔥 Category Tabs */}
      <div className="flex justify-center gap-3 flex-wrap">
        {['monthly','all','answers','uploads'].map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1 rounded-full text-sm capitalize transition
              ${category === cat
                ? 'bg-emerald-500 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 🏆 Podium */}
      {contributors.length >= 3 && (
        <div className="flex items-end justify-center gap-6">

          {[1, 0, 2].map((idx) => {
            const u = contributors[idx];
            const heights = [90, 130, 70];
            const orderIdx = [1,0,2].indexOf(idx);

            return (
              <div key={idx} className="flex flex-col items-center gap-2">

                {/* Avatar */}
                <div className={`relative flex items-center justify-center rounded-2xl font-bold text-white shadow-lg
                  ${idx === 0
                    ? 'w-14 h-14 bg-gradient-to-br from-amber-400 to-yellow-500'
                    : 'w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500'}`}>

                  {u?.name?.[0]?.toUpperCase()}

                  <span className="absolute -top-2 -right-2 text-lg">
                    {rankIcon(idx)}
                  </span>
                </div>

                {/* Name */}
                <div className="text-center">
                  <div className="text-sm font-semibold text-slate-700">
                    {u?.name?.split(' ')[0]}
                  </div>
                  <div className="text-xs text-slate-400">
                    {u?.points?.toLocaleString()} pts
                  </div>
                </div>

                {/* Podium Block */}
                <div
                  className={`rounded-t-2xl w-20 flex items-end justify-center pb-2 text-white font-semibold shadow
                  ${idx === 0
                    ? 'bg-gradient-to-t from-amber-500 to-yellow-400'
                    : 'bg-gradient-to-t from-emerald-500 to-teal-400'
                  }`}
                  style={{ height: `${heights[orderIdx]}px` }}
                >
                  {['2nd','1st','3rd'][orderIdx]}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 📋 Leaderboard List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 divide-y">

        {loading ? (
          Array(5).fill(0).map((_,i) => (
            <div key={i} className="p-4 h-16 animate-pulse bg-slate-50" />
          ))
        ) : contributors.map((u,i) => (
          <div
            key={u._id}
            className={`flex items-center gap-4 p-4 transition
              ${u.badges?.length > 0
                ? 'bg-gradient-to-r from-yellow-50 to-amber-100 border-l-4 border-amber-400'
                : 'hover:bg-slate-50'}`}
          >

            {/* Rank */}
            <span className="text-lg w-8 text-center text-slate-500">
              {rankIcon(i)}
            </span>

            {/* Avatar */}
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 text-white rounded-xl flex items-center justify-center font-bold shadow">
              {u.name?.[0]?.toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="font-medium text-slate-800">{u.name}</div>
              <div className="text-xs text-slate-400">
                {u.faculty || 'Unknown Faculty'}
              </div>
            </div>

            {/* Points */}
            <div className="text-right">
              <div className="font-semibold text-slate-700">
                {u.points?.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400">points</div>
            </div>

            {/* Badges */}
            {u.badges?.length > 0 && (
              <div className="flex gap-1">
                {u.badges.slice(0,2).map((b,j) => (
                  <span key={j} title={b.name}>🏅</span>
                ))}
              </div>
            )}
          </div>
        ))}

        {!loading && contributors.length === 0 && (
          <div className="text-center py-10 text-slate-400 text-sm">
            No contributors yet
          </div>
        )}
      </div>

      {/* 🎯 Points Guide */}
      <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-6 border border-emerald-100 shadow-sm">

        <h2 className="font-semibold text-slate-800 flex items-center gap-2 mb-3">
          <Award size={18} className="text-amber-500" />
          How to Earn Points
        </h2>

        <div className="space-y-2 text-sm">
          {[
            { action:'Upload a resource',  pts:'+10 pts' },
            { action:'Post a question',    pts:'+5 pts'  },
            { action:'Submit an answer',   pts:'+15 pts' },
            { action:'Get Best Answer',    pts:'+25 pts' },
          ].map(({ action, pts }) => (
            <div key={action} className="flex justify-between py-2 border-b border-emerald-100 last:border-0">
              <span className="text-slate-600">{action}</span>
              <span className="text-emerald-600 font-semibold">{pts}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 🎉 Demo Button */}
      <div className="text-center">
        <button
          onClick={handleEarnPoints}
          className="bg-emerald-500 text-white px-4 py-2 rounded-xl shadow hover:bg-emerald-600"
        >
          Simulate Earn Points 🎉
        </button>
      </div>

    </div>
  );
}