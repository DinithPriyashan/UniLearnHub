import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Trophy, Award, Star, TrendingUp, Sparkles, Crown,
  Medal, Upload, MessageSquare, CheckCircle, Zap,
  ChevronUp, Users, Target, Gift, ArrowRight, BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── FadeIn ───────────────────────────────────────────────────────────────────

function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({ end, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const target = parseInt(end) || 0;
          const duration = 1500;
          const startTime = performance.now();
          const animate = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

// ─── Podium Card ──────────────────────────────────────────────────────────────

function PodiumCard({ user, rank, position }) {
  const configs = {
    1: {
      height: 'h-36',
      avatarSize: 'w-20 h-20',
      avatarGradient: 'from-amber-400 to-yellow-500',
      shadow: 'shadow-amber-400/30',
      ringColor: 'ring-amber-300',
      bgGradient: 'from-amber-50 to-yellow-50',
      borderColor: 'border-amber-200',
      barGradient: 'from-amber-400 to-yellow-500',
      crown: true,
      nameSize: 'text-base',
      pointsSize: 'text-sm',
      emoji: '🥇',
      label: '1st Place',
      order: 'order-2',
      mt: 'mt-0',
    },
    2: {
      height: 'h-28',
      avatarSize: 'w-16 h-16',
      avatarGradient: 'from-slate-300 to-slate-400',
      shadow: 'shadow-slate-400/30',
      ringColor: 'ring-slate-300',
      bgGradient: 'from-slate-50 to-gray-50',
      borderColor: 'border-slate-200',
      barGradient: 'from-slate-300 to-slate-400',
      crown: false,
      nameSize: 'text-sm',
      pointsSize: 'text-xs',
      emoji: '🥈',
      label: '2nd Place',
      order: 'order-1',
      mt: 'mt-8',
    },
    3: {
      height: 'h-24',
      avatarSize: 'w-16 h-16',
      avatarGradient: 'from-amber-600 to-yellow-700',
      shadow: 'shadow-amber-600/20',
      ringColor: 'ring-amber-500',
      bgGradient: 'from-orange-50 to-amber-50',
      borderColor: 'border-amber-200',
      barGradient: 'from-amber-600 to-yellow-700',
      crown: false,
      nameSize: 'text-sm',
      pointsSize: 'text-xs',
      emoji: '🥉',
      label: '3rd Place',
      order: 'order-3',
      mt: 'mt-12',
    },
  };

  const c = configs[rank];
  if (!user || !c) return null;

  return (
    <FadeIn delay={rank === 1 ? 200 : rank === 2 ? 100 : 300} className={c.order}>
      <div className={`flex flex-col items-center gap-3 ${c.mt}`}>
        {/* Avatar */}
        <div className="relative">
          {c.crown && (
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10 animate-bounce-slow">
              <Crown size={28} className="text-amber-400 fill-amber-400 drop-shadow-md" />
            </div>
          )}
          <div className={`${c.avatarSize} rounded-2xl bg-gradient-to-br ${c.avatarGradient}
            flex items-center justify-center text-white font-extrabold shadow-xl ${c.shadow}
            ring-4 ${c.ringColor} ring-offset-2 ring-offset-white
            text-xl transition-transform hover:scale-110 duration-300`}>
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div className="absolute -bottom-2 -right-2 text-xl drop-shadow-md">
            {c.emoji}
          </div>
        </div>

        {/* Name & Points */}
        <div className="text-center">
          <div className={`font-display font-bold text-green-900 ${c.nameSize}`}>
            {user.name?.split(' ')[0]}
          </div>
          <div className={`flex items-center gap-1 justify-center ${c.pointsSize}
            font-semibold text-teal-600 mt-0.5`}>
            <Star size={11} className="fill-teal-500 text-teal-500" />
            <AnimatedCounter end={user.points || 0} /> pts
          </div>
        </div>

        {/* Podium bar */}
        <div className={`${c.height} w-24 sm:w-28 rounded-t-2xl bg-gradient-to-b ${c.barGradient}
          flex flex-col items-center justify-start pt-4 shadow-lg relative overflow-hidden`}>
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
              backgroundSize: '8px 8px',
            }}
          />
          <span className="text-white/90 text-xs font-bold relative z-10">{c.label}</span>
        </div>
      </div>
    </FadeIn>
  );
}

// ─── Leaderboard Row ──────────────────────────────────────────────────────────

function LeaderboardRow({ user, rank, index }) {
  const isTopThree = rank <= 3;

  const rankDisplay = () => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return (
      <span className="w-8 h-8 rounded-xl bg-green-50 border border-green-200
        flex items-center justify-center text-sm font-bold text-green-600">
        {rank}
      </span>
    );
  };

  const avatarGradients = [
    'from-amber-400 to-yellow-500',
    'from-slate-300 to-slate-400',
    'from-amber-600 to-yellow-700',
    'from-teal-400 to-emerald-500',
    'from-cyan-400 to-blue-500',
    'from-violet-400 to-purple-500',
    'from-rose-400 to-pink-500',
    'from-green-400 to-teal-500',
  ];

  const gradient = avatarGradients[rank - 1] || avatarGradients[rank % avatarGradients.length];

  return (
    <FadeIn delay={index * 50}>
      <div className={`group flex items-center gap-4 p-4 sm:p-5 rounded-2xl
        transition-all duration-300 ${
          isTopThree
            ? 'bg-gradient-to-r from-amber-50/50 to-transparent hover:from-amber-50'
            : 'hover:bg-green-50/50'
        }`}>
        {/* Rank */}
        <div className="w-10 text-center text-xl shrink-0">
          {rankDisplay()}
        </div>

        {/* Avatar */}
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient}
          flex items-center justify-center text-white font-bold shadow-md
          group-hover:scale-105 transition-transform duration-300 shrink-0`}>
          {user.name?.[0]?.toUpperCase()}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="font-display font-bold text-green-900 text-sm truncate">
            {user.name}
          </div>
          <div className="text-green-500 text-xs mt-0.5 truncate">
            {user.faculty || 'Student'}
          </div>
        </div>

        {/* Badges */}
        {user.badges?.length > 0 && (
          <div className="hidden sm:flex items-center gap-1 shrink-0">
            {user.badges.slice(0, 3).map((b, j) => (
              <span
                key={j}
                title={b.name || 'Badge'}
                className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200
                  flex items-center justify-center text-xs hover:scale-110
                  transition-transform cursor-help"
              >
                🎖️
              </span>
            ))}
            {user.badges.length > 3 && (
              <span className="text-[10px] text-green-400 font-medium">
                +{user.badges.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Points */}
        <div className="text-right shrink-0">
          <div className="font-display font-extrabold text-green-900">
            {user.points?.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 justify-end text-[10px] text-teal-600
            font-medium mt-0.5">
            <Star size={9} className="fill-teal-500 text-teal-500" />
            points
          </div>
        </div>

        {/* Trend indicator */}
        <div className="hidden sm:flex w-8 items-center justify-center shrink-0">
          <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center">
            <ChevronUp size={14} className="text-emerald-500" />
          </div>
        </div>
      </div>
    </FadeIn>
  );
}

// ─── Points Guide Card ────────────────────────────────────────────────────────

function PointsGuide() {
  const actions = [
    {
      action: 'Upload a resource',
      pts: '+10',
      icon: Upload,
      color: 'text-teal-600',
      bg: 'bg-teal-50',
      border: 'border-teal-200',
    },
    {
      action: 'Post a question',
      pts: '+5',
      icon: MessageSquare,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
    },
    {
      action: 'Submit an answer',
      pts: '+15',
      icon: BookOpen,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
    },
    {
      action: 'Get Best Answer',
      pts: '+25',
      icon: CheckCircle,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
      border: 'border-rose-200',
    },
  ];

  return (
    <FadeIn delay={300}>
      <div className="bg-white rounded-2xl border border-green-100 shadow-sm
        overflow-hidden hover:shadow-md transition-shadow duration-300">
        <div className="px-6 py-5 border-b border-green-50 bg-gradient-to-r
          from-amber-50/50 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400
              to-orange-500 flex items-center justify-center shadow-md
              shadow-amber-500/20">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h2 className="font-display font-bold text-green-900">
                How to Earn Points
              </h2>
              <p className="text-green-500 text-xs mt-0.5">
                Contribute and climb the leaderboard
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {actions.map(({ action, pts, icon: Icon, color, bg, border }, idx) => (
            <FadeIn key={action} delay={400 + idx * 80}>
              <div className={`flex items-center gap-4 p-3 rounded-xl
                hover:bg-green-50/50 transition-colors duration-200`}>
                <div className={`w-10 h-10 rounded-xl ${bg} border ${border}
                  flex items-center justify-center shrink-0`}>
                  <Icon size={16} className={color} />
                </div>
                <span className="flex-1 text-sm font-medium text-green-800">
                  {action}
                </span>
                <span className={`font-display font-extrabold text-base ${color}`}>
                  {pts}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </FadeIn>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonRow({ index }) {
  return (
    <div className="flex items-center gap-4 p-5 animate-pulse"
      style={{ animationDelay: `${index * 80}ms` }}>
      <div className="w-8 h-8 bg-green-50 rounded-xl" />
      <div className="w-12 h-12 bg-green-50 rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-32 bg-green-50 rounded-lg" />
        <div className="h-3 w-20 bg-green-50 rounded-lg" />
      </div>
      <div className="space-y-2 text-right">
        <div className="h-5 w-16 bg-green-50 rounded-lg ml-auto" />
        <div className="h-3 w-10 bg-green-50 rounded-lg ml-auto" />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LeaderboardPage() {
  const [contributors, setContributors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/analytics/summary')
      .then(res => {
        setContributors(res.data.topContributors || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const topThree = contributors.slice(0, 3);
  const totalPoints = contributors.reduce((s, c) => s + (c.points || 0), 0);

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(-4px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float 7s ease-in-out 1s infinite; }
        .animate-bounce-slow { animation: bounce-slow 2s ease-in-out infinite; }
      `}</style>

      <div className="min-h-screen">

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-amber-50/60
          via-green-50/40 to-white border-b border-green-100">
          {/* Decorative dots */}
          <div className="absolute inset-0 -z-10 opacity-15"
            style={{
              backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-200/20
            rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-teal-200/20
            rounded-full blur-3xl pointer-events-none" />

          {/* Floating decorative elements */}
          <div className="absolute top-8 right-[8%] hidden lg:block animate-float">
            <div className="bg-white/70 backdrop-blur rounded-xl shadow-lg
              shadow-green-900/5 border border-green-100 px-4 py-2
              flex items-center gap-2">
              <Target size={16} className="text-amber-500" />
              <span className="text-xs font-medium text-green-700">Weekly Reset</span>
            </div>
          </div>
          <div className="absolute bottom-12 right-[12%] hidden lg:block animate-float-delayed">
            <div className="bg-white/70 backdrop-blur rounded-xl shadow-lg
              shadow-green-900/5 border border-green-100 px-4 py-2
              flex items-center gap-2">
              <Gift size={16} className="text-rose-500" />
              <span className="text-xs font-medium text-green-700">Win Badges</span>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <FadeIn>
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full
                  bg-white/70 backdrop-blur border border-amber-200 text-amber-700
                  text-sm font-medium shadow-sm">
                  <Sparkles size={14} className="text-amber-500" />
                  Top Contributors
                </div>
                <h1 className="text-4xl sm:text-5xl font-display font-extrabold
                  text-green-900 tracking-tight">
                  Leaderboard
                </h1>
                <p className="text-green-600 text-base sm:text-lg max-w-md mx-auto">
                  Recognising the most helpful members of our academic community
                </p>
              </div>
            </FadeIn>

            {/* Quick stats */}
            {!loading && contributors.length > 0 && (
              <FadeIn delay={100}>
                <div className="flex justify-center gap-4 mt-8">
                  {[
                    {
                      icon: Users, label: 'Contributors',
                      value: contributors.length,
                      color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-100',
                    },
                    {
                      icon: Star, label: 'Total Points',
                      value: totalPoints,
                      color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100',
                    },
                    {
                      icon: Trophy, label: 'Top Score',
                      value: contributors[0]?.points || 0,
                      color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100',
                    },
                  ].map(stat => (
                    <div key={stat.label}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl
                        bg-white/70 backdrop-blur border ${stat.border} shadow-sm shrink-0`}>
                      <div className={`w-8 h-8 rounded-lg ${stat.bg}
                        flex items-center justify-center`}>
                        <stat.icon size={15} className={stat.color} />
                      </div>
                      <div>
                        <div className="text-lg font-display font-extrabold text-green-900">
                          <AnimatedCounter end={stat.value} />
                        </div>
                        <div className="text-[10px] text-green-500 font-medium -mt-0.5">
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </FadeIn>
            )}
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-10">

          {/* ── Podium ── */}
          {!loading && topThree.length >= 3 && (
            <FadeIn delay={100}>
              <div className="bg-white rounded-3xl border border-green-100 shadow-sm
                overflow-hidden p-8 sm:p-10">
                <div className="flex items-end justify-center gap-4 sm:gap-8">
                  <PodiumCard user={topThree[1]} rank={2} position="second" />
                  <PodiumCard user={topThree[0]} rank={1} position="first" />
                  <PodiumCard user={topThree[2]} rank={3} position="third" />
                </div>
              </div>
            </FadeIn>
          )}

          <div className="grid lg:grid-cols-[1fr,340px] gap-8">
            {/* ── Full Rankings ── */}
            <div className="space-y-4">
              <FadeIn>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-teal-600" />
                    <h2 className="font-display font-bold text-green-900 text-lg">
                      Full Rankings
                    </h2>
                  </div>
                  <span className="text-xs text-green-500 font-medium">
                    {contributors.length} contributors
                  </span>
                </div>
              </FadeIn>

              <FadeIn delay={100}>
                <div className="bg-white rounded-2xl border border-green-100 shadow-sm
                  overflow-hidden divide-y divide-green-50">
                  {loading ? (
                    Array(8).fill(0).map((_, i) => <SkeletonRow key={i} index={i} />)
                  ) : contributors.length === 0 ? (
                    <div className="text-center py-16 space-y-4">
                      <div className="w-20 h-20 mx-auto rounded-2xl bg-green-50
                        border border-green-100 flex items-center justify-center">
                        <Trophy size={36} className="text-green-300" />
                      </div>
                      <h3 className="text-xl font-display font-bold text-green-800">
                        No contributors yet
                      </h3>
                      <p className="text-green-500 text-sm max-w-xs mx-auto">
                        Be the first to contribute and claim the top spot!
                      </p>
                      <Link
                        to="/upload"
                        className="inline-flex items-center gap-2 px-6 py-2.5
                          rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600
                          text-white font-semibold text-sm shadow-md shadow-teal-500/20
                          hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                      >
                        <Upload size={14} /> Start Contributing
                      </Link>
                    </div>
                  ) : (
                    contributors.map((u, i) => (
                      <LeaderboardRow key={u._id} user={u} rank={i + 1} index={i} />
                    ))
                  )}
                </div>
              </FadeIn>
            </div>

            {/* ── Sidebar ── */}
            <div className="space-y-6">
              {/* Points Guide */}
              <PointsGuide />

              {/* Badges info */}
              <FadeIn delay={500}>
                <div className="bg-white rounded-2xl border border-green-100 shadow-sm
                  overflow-hidden hover:shadow-md transition-shadow duration-300">
                  <div className="px-6 py-5 border-b border-green-50 bg-gradient-to-r
                    from-rose-50/50 to-transparent">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400
                        to-pink-500 flex items-center justify-center shadow-md
                        shadow-rose-500/20">
                        <Medal size={18} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-green-900">
                          Badges
                        </h2>
                        <p className="text-green-500 text-xs mt-0.5">
                          Unlock achievements
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    {[
                      {
                        name: 'First Upload',
                        desc: 'Upload your first resource',
                        emoji: '🚀',
                        bg: 'bg-teal-50', border: 'border-teal-200',
                      },
                      {
                        name: 'Helpful Hero',
                        desc: 'Get 5 best answers',
                        emoji: '🦸',
                        bg: 'bg-amber-50', border: 'border-amber-200',
                      },
                      {
                        name: 'Knowledge Guru',
                        desc: 'Reach 500 points',
                        emoji: '🧠',
                        bg: 'bg-emerald-50', border: 'border-emerald-200',
                      },
                      {
                        name: 'Star Contributor',
                        desc: 'Upload 10 verified resources',
                        emoji: '⭐',
                        bg: 'bg-violet-50', border: 'border-violet-200',
                      },
                    ].map((badge, idx) => (
                      <FadeIn key={badge.name} delay={600 + idx * 80}>
                        <div className="flex items-center gap-3 p-3 rounded-xl
                          hover:bg-green-50/50 transition-colors duration-200">
                          <div className={`w-10 h-10 rounded-xl ${badge.bg} border
                            ${badge.border} flex items-center justify-center text-lg shrink-0`}>
                            {badge.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-green-900">
                              {badge.name}
                            </div>
                            <div className="text-[11px] text-green-500 mt-0.5">
                              {badge.desc}
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              </FadeIn>

              {/* CTA */}
              <FadeIn delay={700}>
                <div className="relative rounded-2xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-600
                    via-emerald-600 to-green-700" />
                  <div className="absolute inset-0 opacity-10"
                    style={{
                      backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
                      backgroundSize: '16px 16px',
                    }}
                  />
                  <div className="relative z-10 p-6 text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-white/15
                      backdrop-blur flex items-center justify-center">
                      <Trophy size={22} className="text-white" />
                    </div>
                    <h3 className="font-display font-bold text-white text-lg">
                      Ready to Compete?
                    </h3>
                    <p className="text-teal-100 text-sm">
                      Start contributing and climb the rankings!
                    </p>
                    <Link
                      to="/upload"
                      className="group inline-flex items-center gap-2 px-6 py-2.5
                        rounded-xl bg-white text-teal-700 font-bold text-sm
                        shadow-lg shadow-black/10 hover:shadow-xl
                        hover:-translate-y-0.5 transition-all duration-300"
                    >
                      Get Started
                      <ArrowRight size={14}
                        className="group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}