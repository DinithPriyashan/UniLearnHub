import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Award } from 'lucide-react';

const rankIcon = (i) => ['🥇','🥈','🥉'][i] || `#${i+1}`;

export default function LeaderboardPage() {
  const [contributors, setContributors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/analytics/summary')
      .then(res => { setContributors(res.data.topContributors||[]); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto">
          <Trophy size={28} className="text-amber-600" />
        </div>
        <h1 className="text-3xl font-display font-bold text-green-900">Leaderboard</h1>
        <p className="text-green-600">Top contributors this month</p>
      </div>

      {/* Top 3 podium */}
      {contributors.length >= 3 && (
        <div className="flex items-end justify-center gap-4 pb-4">
          {[1, 0, 2].map((idx) => {
            const u = contributors[idx];
            const heights = [28, 36, 24];
            const orderIdx = [1,0,2].indexOf(idx);
            return (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-teal-100 rounded-2xl flex items-center justify-center text-lg font-bold text-teal-700 relative">
                  {u?.name?.[0]?.toUpperCase()}
                  <span className="absolute -top-2 -right-2 text-base">{rankIcon(idx)}</span>
                </div>
                <div className="text-center">
                  <div className="text-green-800 text-sm font-medium">{u?.name?.split(' ')[0]}</div>
                  <div className="text-green-500 text-xs">{u?.points?.toLocaleString()} pts</div>
                </div>
                <div className="bg-teal-100 rounded-t-xl w-20 flex items-end justify-center pb-2"
                  style={{ height:`${heights[orderIdx]*3}px` }}>
                  <span className="text-teal-600 text-xs font-medium">{['2nd','1st','3rd'][orderIdx]}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      <div className="card divide-y divide-green-100">
        {loading ? (
          Array(5).fill(0).map((_,i) => <div key={i} className="p-4 h-16 animate-pulse bg-green-50/50" />)
        ) : contributors.map((u,i) => (
          <div key={u._id} className="flex items-center gap-4 p-4">
            <span className="text-xl w-8 text-center">{rankIcon(i)}</span>
            <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center font-bold text-teal-700">
              {u.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="font-medium text-green-900">{u.name}</div>
              <div className="text-green-500 text-xs">{u.faculty||'Unknown Faculty'}</div>
            </div>
            <div className="text-right">
              <div className="font-medium text-green-800">{u.points?.toLocaleString()}</div>
              <div className="text-green-500 text-xs">points</div>
            </div>
            {u.badges?.length > 0 && (
              <div className="flex gap-1">
                {u.badges.slice(0,2).map((b,j) => <span key={j} title={b.name} className="text-sm">🎖️</span>)}
              </div>
            )}
          </div>
        ))}
        {!loading && contributors.length === 0 && (
          <div className="text-center py-10 text-green-500 text-sm">No contributors yet</div>
        )}
      </div>

      {/* Points guide */}
      <div className="card p-5 space-y-3">
        <h2 className="font-display font-semibold text-green-900 flex items-center gap-2">
          <Award size={16} className="text-amber-500" /> How to Earn Points
        </h2>
        <div className="space-y-2 text-sm">
          {[
            { action:'Upload a resource',  pts:'+10 pts' },
            { action:'Post a question',    pts:'+5 pts'  },
            { action:'Submit an answer',   pts:'+15 pts' },
            { action:'Get Best Answer',    pts:'+25 pts' },
          ].map(({ action, pts }) => (
            <div key={action} className="flex justify-between items-center py-1.5 border-b border-green-50 last:border-0">
              <span className="text-green-700">{action}</span>
              <span className="text-emerald-600 font-medium">{pts}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
