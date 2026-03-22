import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BookOpen, MessageSquare, Users, Download, ArrowRight, Star, Shield, Zap, Award, TrendingUp } from 'lucide-react';

const TrustBar = ({ score }) => (
  <div className="h-1.5 rounded-full bg-green-100 overflow-hidden">
    <div className="h-full rounded-full transition-all duration-500"
      style={{ width: `${score}%`, background: score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444' }} />
  </div>
);

export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/analytics/summary').then(res => setStats(res.data)).catch(() => {});
  }, []);

  const features = [
    { icon: Shield, title: 'Trust Score System',    desc: 'Every resource rated by the community for quality assurance',          color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { icon: Zap,    title: 'Smart Tag Suggestions', desc: 'Auto-suggest module tags for better resource discoverability',          color: 'text-teal-600',    bg: 'bg-teal-50'    },
    { icon: TrendingUp, title: 'Exam Pattern Analyser', desc: 'Visualise frequent topics from past papers to focus study',        color: 'text-amber-600',   bg: 'bg-amber-50'   },
    { icon: Award,  title: 'Gamified Points',       desc: 'Earn badges and points for uploading and answering questions',         color: 'text-rose-600',    bg: 'bg-rose-50'    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-20">

      {/* Hero */}
      <section className="text-center space-y-6 py-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-teal-200 bg-teal-50 text-teal-700 text-sm mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Smart Academic Resource Platform
        </div>
        <h1 className="text-5xl sm:text-6xl font-display font-bold text-green-900 leading-tight">
          Learn Smarter with<br />
          <span className="text-teal-600">Verified Resources</span>
        </h1>
        <p className="text-green-700 text-lg max-w-2xl mx-auto leading-relaxed">
          Access lecture notes, past papers and peer Q&A — all with community trust scores,
          version control and a gamified experience built for serious students.
        </p>
        <div className="flex flex-wrap gap-4 justify-center pt-2">
          <Link to="/resources" className="btn-primary flex items-center gap-2 text-base px-7 py-3">
            Browse Resources <ArrowRight size={16} />
          </Link>
          <Link to="/questions" className="btn-secondary flex items-center gap-2 text-base px-7 py-3">
            Explore Q&amp;A
          </Link>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Resources',  value: stats.totalResources?.toLocaleString(),    icon: BookOpen,      color: 'text-teal-600',    bg: 'bg-teal-50'    },
            { label: 'Questions',  value: stats.totalQuestions?.toLocaleString(),    icon: MessageSquare, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Students',   value: stats.totalUsers?.toLocaleString(),        icon: Users,         color: 'text-amber-600',   bg: 'bg-amber-50'   },
            { label: 'Purchases',  value: stats.totalTransactions?.toLocaleString(), icon: Download,      color: 'text-rose-500',    bg: 'bg-rose-50'    },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-5 text-center">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mx-auto mb-2`}>
                <Icon className={color} size={20} />
              </div>
              <div className="text-2xl font-display font-bold text-green-900">{value || '0'}</div>
              <div className="text-green-600 text-sm mt-1">{label}</div>
            </div>
          ))}
        </section>
      )}

      {/* Features */}
      <section className="space-y-6">
        <h2 className="text-3xl font-display font-bold text-green-900 text-center">Unique Features</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc, color, bg }) => (
            <div key={title} className="card card-hover p-6 space-y-3">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon className={color} size={20} />
              </div>
              <h3 className="font-display font-semibold text-green-900">{title}</h3>
              <p className="text-green-600 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Resources */}
      {stats?.topResources?.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-green-900">Top Resources</h2>
            <Link to="/resources" className="text-teal-600 hover:text-teal-700 text-sm flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.topResources.slice(0, 3).map(r => (
              <Link key={r._id} to={`/resources/${r._id}`} className="card card-hover p-5 space-y-3 block">
                <div className="flex items-start justify-between">
                  <h3 className="font-medium text-green-900 leading-snug flex-1">{r.title}</h3>
                  <span className="badge bg-teal-50 text-teal-700 ml-2 shrink-0">{r.module}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-green-600">
                    <span className="flex items-center gap-1"><Download size={11} /> {r.downloads} downloads</span>
                    <span className="text-teal-700 font-medium">{r.trustScore}/100</span>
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
            <h2 className="text-2xl font-display font-bold text-green-900">Top Contributors</h2>
            <Link to="/leaderboard" className="text-teal-600 hover:text-teal-700 text-sm flex items-center gap-1">
              Leaderboard <ArrowRight size={14} />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {stats.topContributors.map((u, i) => (
              <div key={u._id} className="card p-5 text-center min-w-[140px] shrink-0">
                <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center text-lg font-bold text-teal-700 mx-auto mb-2 relative">
                  {u.name?.[0]?.toUpperCase()}
                  {i < 3 && <span className="absolute -top-1 -right-1 text-sm">{['🥇','🥈','🥉'][i]}</span>}
                </div>
                <div className="font-medium text-green-800 text-sm">{u.name?.split(' ')[0]}</div>
                <div className="text-green-600 text-xs mt-1">{u.points?.toLocaleString()} pts</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="card p-10 text-center space-y-5 bg-gradient-to-br from-teal-50 to-emerald-50 border-teal-200">
        <h2 className="text-3xl font-display font-bold text-green-900">Start Contributing Today</h2>
        <p className="text-green-700 max-w-md mx-auto">
          Upload resources, answer questions, earn points and badges. Be part of a trusted academic community.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/register" className="btn-primary px-8 py-3">Join Free</Link>
          <Link to="/upload" className="btn-secondary px-8 py-3">Upload Resource</Link>
        </div>
      </section>
    </div>
  );
}
