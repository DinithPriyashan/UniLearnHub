import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, Award, Medal } from 'lucide-react';

const rankIcon = (i) => ['🥇', '🥈', '🥉'][i] || `#${i + 1}`;

export default function LeaderboardPage() {
  const [contributors, setContributors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/analytics/summary').then(res => {
      setContributors(res.data.topContributors || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto">
          <Trophy size={28} className="text-amber-400" />
        </div>
        <h1 className="text-3xl font-display font-bold text-ink-100">Leaderboard</h1>
        <p className="text-ink-500">Top contributors this month</p>
      </div>

      {/* Top 3 Podium */}
      {contributors.length >= 3 && (
        <div className="flex items-end justify-center gap-4 pb-4">
          {[1, 0, 2].map((idx) => {
            const u = contributors[idx];
            const heights = [28, 36, 24];
            const orderIdx = [1, 0, 2].indexOf(idx);
            return (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-ink-700 rounded-2xl flex items-center justify-center text-lg font-bold text-ink-100 relative">
                  {u?.name?.[0]?.toUpperCase()}
                  <span className="absolute -top-2 -right-2 text-base">{rankIcon(idx)}</span>
                </div>
                <div className="text-center">
                  <div className="text-ink-200 text-sm font-medium">{u?.name?.split(' ')[0]}</div>
                  <div className="text-ink-500 text-xs">{u?.points?.toLocaleString()} pts</div>
                </div>
                <div className={`bg-ink-800 rounded-t-xl w-20 flex items-end justify-center pb-2`}
                  style={{ height: `${heights[orderIdx] * 3}px` }}>
                  <span className="text-ink-500 text-xs">{['2nd', '1st', '3rd'][orderIdx]}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full List */}
      <div className="card divide-y divide-ink-800/50">
        {loading ? (
          Array(5).fill(0).map((_, i) => <div key={i} className="p-4 h-16 animate-pulse" />)
        ) : contributors.map((u, i) => (
          <div key={u._id} className="flex items-center gap-4 p-4">
            <span className="text-xl w-8 text-center">{rankIcon(i)}</span>
            <div className="w-10 h-10 bg-ink-700 rounded-xl flex items-center justify-center font-bold text-ink-200">
              {u.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="font-medium text-ink-100">{u.name}</div>
              <div className="text-ink-500 text-xs">{u.faculty || 'Unknown Faculty'}</div>
            </div>
            <div className="text-right">
              <div className="font-medium text-ink-200">{u.points?.toLocaleString()}</div>
              <div className="text-ink-500 text-xs">points</div>
            </div>
            {u.badges?.length > 0 && (
              <div className="flex gap-1">
                {u.badges.slice(0, 2).map((b, j) => <span key={j} title={b.name} className="text-sm">🎖️</span>)}
              </div>
            )}
          </div>
        ))}
        {!loading && contributors.length === 0 && (
          <div className="text-center py-10 text-ink-500 text-sm">No contributors yet</div>
        )}
      </div>

      {/* Points Guide */}
      <div className="card p-5 space-y-3">
        <h2 className="font-display font-semibold text-ink-100 flex items-center gap-2"><Award size={16} /> How to Earn Points</h2>
        <div className="space-y-2 text-sm">
          {[
            { action: 'Upload a resource', pts: '+10 pts' },
            { action: 'Post a question', pts: '+5 pts' },
            { action: 'Submit an answer', pts: '+15 pts' },
            { action: 'Get Best Answer', pts: '+25 pts' },
          ].map(({ action, pts }) => (
            <div key={action} className="flex justify-between text-ink-400">
              <span>{action}</span>
              <span className="text-emerald-400 font-medium">{pts}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
