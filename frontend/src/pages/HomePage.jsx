import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BookOpen, MessageSquare, Users, Download, ArrowRight, Star, Shield, Zap, Award, TrendingUp } from 'lucide-react';

const TrustBar = ({ score }) => (
  <div className="trust-bar w-full">
    <div className="h-full rounded-full transition-all duration-500"
      style={{ width: `${score}%`, background: score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e' }} />
  </div>
);

export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/analytics/summary').then(res => setStats(res.data)).catch(() => {});
  }, []);

  const features = [
    { icon: Shield, title: 'Trust Score System', desc: 'Every resource rated by the community for quality assurance', color: 'text-emerald-400' },
    { icon: Zap, title: 'Smart Tag Suggestions', desc: 'AI-powered module tag suggestions for better discoverability', color: 'text-ink-400' },
    { icon: TrendingUp, title: 'Exam Pattern Analyzer', desc: 'Visualize frequent topics from past papers to focus your study', color: 'text-amber-400' },
    { icon: Award, title: 'Gamified Points', desc: 'Earn badges and points for contributing quality content', color: 'text-rose-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-20">
      {/* Hero */}
      <section className="text-center space-y-6 py-8 animate-fade-up">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-ink-700 bg-ink-900/50 text-ink-400 text-sm mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Smart Academic Resource Platform
        </div>
        <h1 className="text-5xl sm:text-6xl font-display font-bold text-ink-50 leading-tight">
          Learn Smarter with<br />
          <span className="text-ink-400">Verified Resources</span>
        </h1>
        <p className="text-ink-400 text-lg max-w-2xl mx-auto leading-relaxed">
          Access lecture notes, past papers, and peer Q&A — all with community trust scores, version control, and a gamified experience built for serious students.
        </p>
        <div className="flex flex-wrap gap-4 justify-center pt-2">
          <Link to="/resources" className="btn-primary flex items-center gap-2 text-base px-7 py-3">
            Browse Resources <ArrowRight size={16} />
          </Link>
          <Link to="/questions" className="btn-secondary flex items-center gap-2 text-base px-7 py-3">
            Explore Q&A
          </Link>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Resources', value: stats.totalResources?.toLocaleString(), icon: BookOpen, color: 'text-ink-400' },
            { label: 'Questions', value: stats.totalQuestions?.toLocaleString(), icon: MessageSquare, color: 'text-emerald-400' },
            { label: 'Students', value: stats.totalUsers?.toLocaleString(), icon: Users, color: 'text-amber-400' },
            { label: 'Purchases', value: stats.totalTransactions?.toLocaleString(), icon: Download, color: 'text-rose-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-5 text-center">
              <Icon className={`mx-auto mb-2 ${color}`} size={22} />
              <div className="text-2xl font-display font-bold text-ink-100">{value || '0'}</div>
              <div className="text-ink-500 text-sm mt-1">{label}</div>
            </div>
          ))}
        </section>
      )}

      {/* Features */}
      <section className="space-y-6">
        <h2 className="text-3xl font-display font-bold text-ink-100 text-center">Unique Features</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card card-hover p-6 space-y-3">
              <div className={`w-10 h-10 rounded-xl bg-ink-800 flex items-center justify-center ${color}`}>
                <Icon size={20} />
              </div>
              <h3 className="font-display font-semibold text-ink-100">{title}</h3>
              <p className="text-ink-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Resources */}
      {stats?.topResources?.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-ink-100">Top Resources</h2>
            <Link to="/resources" className="text-ink-400 hover:text-ink-200 text-sm flex items-center gap-1">View all <ArrowRight size={14} /></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.topResources.slice(0, 3).map(r => (
              <Link key={r._id} to={`/resources/${r._id}`} className="card card-hover p-5 space-y-3 block">
                <div className="flex items-start justify-between">
                  <h3 className="font-medium text-ink-100 leading-snug flex-1">{r.title}</h3>
                  <span className="badge bg-ink-800 text-ink-400 ml-2 shrink-0">{r.module}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-ink-500">
                    <span className="flex items-center gap-1"><Download size={11} /> {r.downloads} downloads</span>
                    <span className="text-ink-400 font-medium">{r.trustScore}/100</span>
                  </div>
                  <TrustBar score={r.trustScore} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top Contributors */}
      {stats?.topContributors?.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-ink-100">Top Contributors</h2>
            <Link to="/leaderboard" className="text-ink-400 hover:text-ink-200 text-sm flex items-center gap-1">Leaderboard <ArrowRight size={14} /></Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {stats.topContributors.map((u, i) => (
              <div key={u._id} className="card p-5 text-center min-w-[140px] shrink-0">
                <div className="w-12 h-12 rounded-full bg-ink-700 flex items-center justify-center text-lg font-bold text-ink-200 mx-auto mb-2 relative">
                  {u.name?.[0]?.toUpperCase()}
                  {i < 3 && <span className="absolute -top-1 -right-1 text-sm">{['🥇','🥈','🥉'][i]}</span>}
                </div>
                <div className="font-medium text-ink-200 text-sm">{u.name?.split(' ')[0]}</div>
                <div className="text-ink-400 text-xs mt-1">{u.points?.toLocaleString()} pts</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="card p-10 text-center space-y-5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-ink-600/10 to-transparent pointer-events-none" />
        <h2 className="text-3xl font-display font-bold text-ink-100">Start Contributing Today</h2>
        <p className="text-ink-400 max-w-md mx-auto">Upload resources, answer questions, earn points and badges. Be part of a trusted academic community.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/register" className="btn-primary px-8 py-3">Join Free</Link>
          <Link to="/upload" className="btn-secondary px-8 py-3">Upload Resource</Link>
        </div>
      </section>
    </div>
  );
}
