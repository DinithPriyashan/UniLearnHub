import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen, MessageSquare, Users, Download, ArrowRight,
  Star, Shield, Zap, Award, TrendingUp, Sparkles,
  ChevronRight, GraduationCap, FileText, Heart
} from 'lucide-react';

/* ───────── animated counter ───────── */
function AnimatedCounter({ end, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const target = parseInt(end) || 0;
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
  }, [end, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ───────── trust bar ───────── */
const TrustBar = ({ score }) => (
  <div className="h-2 rounded-full bg-gradient-to-r from-green-100 to-emerald-100 overflow-hidden">
    <div
      className="h-full rounded-full transition-all duration-700 ease-out shadow-sm"
      style={{
        width: `${score}%`,
        background:
          score >= 70
            ? 'linear-gradient(90deg, #10b981, #059669)'
            : score >= 40
            ? 'linear-gradient(90deg, #f59e0b, #d97706)'
            : 'linear-gradient(90deg, #ef4444, #dc2626)',
      }}
    />
  </div>
);

/* ───────── floating blobs (decorative) ───────── */
function FloatingBlobs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl animate-blob" />
      <div className="absolute top-20 -right-32 w-80 h-80 bg-emerald-200/30 rounded-full blur-3xl animate-blob animation-delay-2000" />
      <div className="absolute -bottom-32 left-1/3 w-72 h-72 bg-amber-100/30 rounded-full blur-3xl animate-blob animation-delay-4000" />
    </div>
  );
}

/* ───────── fade‑in on scroll wrapper ───────── */
function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ═══════════════════════ PAGE ═══════════════════════ */
export default function HomePage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get('/api/analytics/summary').then(r => setStats(r.data)).catch(() => {});
  }, []);

  const features = [
    {
      icon: Shield, title: 'Trust Score System',
      desc: 'Every resource rated by the community — so you always know what\'s worth your time.',
      color: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-200',
      gradient: 'from-emerald-500 to-green-600',
    },
    {
      icon: Zap, title: 'Smart Tag Suggestions',
      desc: 'Auto‑suggested module tags make finding the right material effortless.',
      color: 'text-teal-600', bg: 'bg-teal-50', ring: 'ring-teal-200',
      gradient: 'from-teal-500 to-cyan-600',
    },
    {
      icon: TrendingUp, title: 'Exam Pattern Analyser',
      desc: 'Visualise frequently tested topics from past papers and study smarter.',
      color: 'text-amber-600', bg: 'bg-amber-50', ring: 'ring-amber-200',
      gradient: 'from-amber-500 to-orange-600',
    },
    {
      icon: Award, title: 'Gamified Points & Badges',
      desc: 'Earn recognition for every upload, answer and helpful contribution you make.',
      color: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-200',
      gradient: 'from-rose-500 to-pink-600',
    },
  ];

  const howItWorks = [
    { step: '01', title: 'Create Account', desc: 'Sign up in seconds — it\'s completely free.', icon: Users },
    { step: '02', title: 'Discover & Upload', desc: 'Browse resources or share your own notes & papers.', icon: FileText },
    { step: '03', title: 'Rate & Discuss', desc: 'Leave reviews, ask questions, and help peers.', icon: MessageSquare },
    { step: '04', title: 'Earn & Grow', desc: 'Collect points, badges, and climb the leaderboard.', icon: Award },
  ];

  return (
    <>
      {/* inject keyframes once */}
      <style>{`
        @keyframes blob {
          0%,100%{ transform: translate(0,0) scale(1) }
          33%{ transform: translate(30px,-40px) scale(1.1) }
          66%{ transform: translate(-20px,20px) scale(0.9) }
        }
        .animate-blob{ animation: blob 8s ease-in-out infinite }
        .animation-delay-2000{ animation-delay:2s }
        .animation-delay-4000{ animation-delay:4s }

        @keyframes float{
          0%,100%{ transform: translateY(0) }
          50%{ transform: translateY(-12px) }
        }
        .animate-float{ animation: float 6s ease-in-out infinite }
        .animate-float-slow{ animation: float 8s ease-in-out infinite }
        .animate-float-delayed{ animation: float 7s ease-in-out 1s infinite }

        @keyframes shimmer{
          0%{ background-position:-200% 0 }
          100%{ background-position:200% 0 }
        }
        .animate-shimmer{
          background: linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);
          background-size:200% 100%;
          animation: shimmer 3s infinite;
        }

        @keyframes gradient-shift{
          0%,100%{ background-position:0% 50% }
          50%{ background-position:100% 50% }
        }
        .animate-gradient{
          background-size:200% 200%;
          animation: gradient-shift 6s ease infinite;
        }
      `}</style>

      <div className="min-h-screen">

        {/* ────────────────── HERO ────────────────── */}
        <section className="relative overflow-hidden py-20 sm:py-28">
          <FloatingBlobs />

          {/* decorative grid dots */}
          <div className="absolute inset-0 -z-10"
            style={{
              backgroundImage: 'radial-gradient(circle,#d1d5db 1px,transparent 1px)',
              backgroundSize: '32px 32px',
              opacity: 0.25,
            }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-8">
            <FadeIn>
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full
                border border-teal-200 bg-white/70 backdrop-blur text-teal-700
                text-sm font-medium shadow-sm">
                <Sparkles size={14} className="text-amber-500" />
                Smart Academic Resource Platform
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </FadeIn>

            <FadeIn delay={100}>
              <h1 className="text-5xl sm:text-7xl font-display font-extrabold
                text-green-900 leading-[1.1] tracking-tight">
                Learn Smarter with
                <br />
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-teal-600 via-emerald-500 to-green-600
                    bg-clip-text text-transparent animate-gradient">
                    Verified Resources
                  </span>
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12"
                    fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 8 C60 2, 120 2, 150 6 S240 12, 298 4"
                      stroke="#14b8a6" strokeWidth="3" strokeLinecap="round"
                      className="animate-draw" />
                  </svg>
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={200}>
              <p className="text-green-700/80 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
                Access lecture notes, past papers &amp; peer Q&amp;A — all with community trust
                scores, version control and a gamified experience built for serious students.
              </p>
            </FadeIn>

            <FadeIn delay={300}>
              <div className="flex flex-wrap gap-4 justify-center pt-2">
                <Link to="/resources"
                  className="group relative inline-flex items-center gap-2 px-8 py-3.5
                    rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600
                    text-white font-semibold shadow-lg shadow-teal-500/25
                    hover:shadow-xl hover:shadow-teal-500/30
                    hover:-translate-y-0.5 transition-all duration-300 text-base">
                  <span className="absolute inset-0 rounded-xl animate-shimmer" />
                  Browse Resources
                  <ArrowRight size={16}
                    className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/questions"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl
                    bg-white border-2 border-green-200 text-green-700
                    font-semibold shadow-sm hover:border-teal-300
                    hover:bg-teal-50 hover:-translate-y-0.5 transition-all
                    duration-300 text-base">
                  Explore Q&amp;A
                </Link>
              </div>
            </FadeIn>

            {/* floating mini cards */}
            <FadeIn delay={500}>
              <div className="relative max-w-3xl mx-auto mt-12 h-28 hidden sm:block">
                {/* card 1 */}
                <div className="absolute left-4 top-0 animate-float bg-white rounded-2xl
                  shadow-lg shadow-green-900/5 border border-green-100 px-5 py-3
                  flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                    <BookOpen size={18} className="text-emerald-600" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-green-500 font-medium">Resources</div>
                    <div className="font-bold text-green-900 text-sm">
                      {stats?.totalResources?.toLocaleString() ?? '—'}
                    </div>
                  </div>
                </div>
                {/* card 2 */}
                <div className="absolute right-4 top-2 animate-float-delayed bg-white
                  rounded-2xl shadow-lg shadow-green-900/5 border border-green-100
                  px-5 py-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                    <Star size={18} className="text-amber-500" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-green-500 font-medium">Avg Trust</div>
                    <div className="font-bold text-green-900 text-sm">92 / 100</div>
                  </div>
                </div>
                {/* card 3 */}
                <div className="absolute left-1/2 -translate-x-1/2 top-8 animate-float-slow
                  bg-white rounded-2xl shadow-lg shadow-green-900/5 border
                  border-green-100 px-5 py-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-100 flex items-center justify-center">
                    <Heart size={18} className="text-rose-500" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs text-green-500 font-medium">Community</div>
                    <div className="font-bold text-green-900 text-sm">
                      {stats?.totalUsers?.toLocaleString() ?? '—'} students
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ────────────────── STATS ────────────────── */}
        {stats && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-4 mb-20">
            <FadeIn>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { label:'Resources',  value: stats.totalResources,     icon: BookOpen,      from:'from-teal-500',    to:'to-cyan-500'    },
                  { label:'Questions',   value: stats.totalQuestions,     icon: MessageSquare, from:'from-emerald-500', to:'to-green-500'   },
                  { label:'Students',    value: stats.totalUsers,         icon: Users,         from:'from-amber-500',   to:'to-orange-500'  },
                  { label:'Purchases',   value: stats.totalTransactions,  icon: Download,      from:'from-rose-500',    to:'to-pink-500'    },
                ].map(({ label, value, icon: Icon, from, to }, idx) => (
                  <div key={label}
                    className="group relative bg-white rounded-2xl border border-green-100
                      p-6 text-center shadow-sm hover:shadow-lg hover:-translate-y-1
                      transition-all duration-300 overflow-hidden">
                    {/* colour accent */}
                    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${from} ${to}
                      scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-2xl bg-gradient-to-br ${from} ${to}
                      flex items-center justify-center shadow-md`}>
                      <Icon size={22} className="text-white" />
                    </div>
                    <div className="text-3xl font-display font-extrabold text-green-900">
                      <AnimatedCounter end={value || 0} />
                    </div>
                    <div className="text-green-500 text-sm font-medium mt-1">{label}</div>
                  </div>
                ))}
              </div>
            </FadeIn>
          </section>
        )}

        {/* ────────────────── FEATURES ────────────────── */}
        <section className="relative py-20 bg-gradient-to-b from-green-50/60 to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
            <FadeIn>
              <div className="text-center space-y-3">
                <span className="inline-block text-sm font-semibold text-teal-600 tracking-wider uppercase">
                  Why Choose Us
                </span>
                <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-green-900">
                  Unique Features
                </h2>
                <p className="text-green-600 max-w-lg mx-auto">
                  Built from the ground up to make academic collaboration trustworthy and fun.
                </p>
              </div>
            </FadeIn>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map(({ icon: Icon, title, desc, color, bg, ring, gradient }, idx) => (
                <FadeIn key={title} delay={idx * 100}>
                  <div className={`group relative bg-white rounded-2xl border border-green-100
                    p-7 space-y-4 shadow-sm hover:shadow-xl hover:-translate-y-1
                    transition-all duration-300 overflow-hidden h-full`}>
                    {/* hover gradient overlay */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${gradient}
                      opacity-0 group-hover:opacity-[0.04] transition-opacity duration-500`} />
                    <div className={`w-12 h-12 ${bg} rounded-2xl ring-4 ${ring}/50
                      flex items-center justify-center group-hover:scale-110
                      transition-transform duration-300`}>
                      <Icon className={color} size={22} />
                    </div>
                    <h3 className="font-display font-bold text-green-900 text-lg">{title}</h3>
                    <p className="text-green-600 text-sm leading-relaxed">{desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ────────────────── HOW IT WORKS ────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 space-y-12">
          <FadeIn>
            <div className="text-center space-y-3">
              <span className="inline-block text-sm font-semibold text-teal-600 tracking-wider uppercase">
                Getting Started
              </span>
              <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-green-900">
                How It Works
              </h2>
            </div>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {/* connector line (desktop) */}
            <div className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-0.5
              bg-gradient-to-r from-teal-200 via-emerald-200 to-green-200" />

            {howItWorks.map(({ step, title, desc, icon: Icon }, idx) => (
              <FadeIn key={step} delay={idx * 120}>
                <div className="relative text-center space-y-4">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br
                      from-teal-100 to-emerald-100" />
                    <div className="absolute inset-2 rounded-full bg-white flex items-center
                      justify-center shadow-inner">
                      <Icon size={28} className="text-teal-600" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full
                      bg-gradient-to-br from-teal-500 to-emerald-600 text-white
                      text-xs font-bold flex items-center justify-center shadow-md">
                      {step}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-green-900">{title}</h3>
                  <p className="text-green-600 text-sm leading-relaxed max-w-xs mx-auto">{desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* ────────────────── TOP RESOURCES ────────────────── */}
        {stats?.topResources?.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 space-y-6">
            <FadeIn>
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-sm font-semibold text-teal-600 tracking-wider uppercase">
                    Most Popular
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-green-900 mt-1">
                    Top Resources
                  </h2>
                </div>
                <Link to="/resources"
                  className="group text-teal-600 hover:text-teal-700 text-sm font-medium
                    flex items-center gap-1">
                  View all
                  <ChevronRight size={14}
                    className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </FadeIn>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats.topResources.slice(0, 3).map((r, idx) => (
                <FadeIn key={r._id} delay={idx * 100}>
                  <Link to={`/resources/${r._id}`}
                    className="group relative bg-white rounded-2xl border border-green-100
                      p-6 space-y-4 block shadow-sm hover:shadow-xl hover:-translate-y-1
                      transition-all duration-300 overflow-hidden h-full">
                    {/* rank badge */}
                    <div className="absolute top-4 right-4 w-8 h-8 rounded-full
                      bg-gradient-to-br from-amber-400 to-orange-500 text-white
                      text-xs font-bold flex items-center justify-center shadow-md">
                      #{idx + 1}
                    </div>

                    <div className="pr-10">
                      <span className="inline-block text-xs font-semibold px-2.5 py-1
                        rounded-lg bg-teal-50 text-teal-700 border border-teal-100 mb-2">
                        {r.module}
                      </span>
                      <h3 className="font-display font-bold text-green-900 leading-snug
                        group-hover:text-teal-700 transition-colors">
                        {r.title}
                      </h3>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-green-500">
                          <Download size={12} />
                          {r.downloads?.toLocaleString()} downloads
                        </span>
                        <span className="font-bold text-teal-700">{r.trustScore}/100</span>
                      </div>
                      <TrustBar score={r.trustScore} />
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </section>
        )}

        {/* ────────────────── TOP CONTRIBUTORS ────────────────── */}
        {stats?.topContributors?.length > 0 && (
          <section className="relative py-20 bg-gradient-to-b from-white to-green-50/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
              <FadeIn>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-sm font-semibold text-teal-600 tracking-wider uppercase">
                      Community Heroes
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-display font-extrabold
                      text-green-900 mt-1">
                      Top Contributors
                    </h2>
                  </div>
                  <Link to="/leaderboard"
                    className="group text-teal-600 hover:text-teal-700 text-sm font-medium
                      flex items-center gap-1">
                    Leaderboard
                    <ChevronRight size={14}
                      className="group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </FadeIn>

              <FadeIn delay={100}>
                <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory
                  scrollbar-thin scrollbar-thumb-green-200 scrollbar-track-transparent">
                  {stats.topContributors.map((u, i) => (
                    <div key={u._id}
                      className="group bg-white rounded-2xl border border-green-100
                        p-6 text-center min-w-[160px] shrink-0 snap-start shadow-sm
                        hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                      <div className="relative mx-auto w-16 h-16 mb-3">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center
                          text-xl font-extrabold text-white shadow-md
                          ${i === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-500' :
                            i === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-400' :
                            i === 2 ? 'bg-gradient-to-br from-amber-600 to-yellow-700' :
                            'bg-gradient-to-br from-teal-400 to-emerald-500'}`}>
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        {i < 3 && (
                          <span className="absolute -top-1 -right-1 text-lg drop-shadow">
                            {['🥇', '🥈', '🥉'][i]}
                          </span>
                        )}
                      </div>
                      <div className="font-display font-bold text-green-900 text-sm">
                        {u.name?.split(' ')[0]}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold
                        text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full">
                        <Star size={10} className="fill-teal-500 text-teal-500" />
                        {u.points?.toLocaleString()} pts
                      </div>
                    </div>
                  ))}
                </div>
              </FadeIn>
            </div>
          </section>
        )}

        {/* ────────────────── CTA ────────────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <FadeIn>
            <div className="relative rounded-3xl overflow-hidden">
              {/* background */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-600 via-emerald-600
                to-green-700 animate-gradient" />
              <div className="absolute inset-0"
                style={{
                  backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.08) 0%, transparent 50%)',
                }}
              />
              {/* dots */}
              <div className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: 'radial-gradient(circle,#fff 1px,transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              <div className="relative z-10 px-8 sm:px-14 py-16 sm:py-20 text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                  bg-white/15 backdrop-blur text-white/90 text-sm font-medium">
                  <GraduationCap size={14} />
                  Join thousands of students
                </div>
                <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-white
                  leading-tight">
                  Start Contributing<br className="hidden sm:block" /> Today
                </h2>
                <p className="text-teal-100 max-w-md mx-auto text-lg leading-relaxed">
                  Upload resources, answer questions, earn points and badges.
                  Be part of a trusted academic community.
                </p>
                <div className="flex flex-wrap gap-4 justify-center pt-2">
                  <Link to="/register"
                    className="group inline-flex items-center gap-2 px-9 py-3.5 rounded-xl
                      bg-white text-teal-700 font-bold shadow-lg shadow-black/10
                      hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                    Join Free
                    <ArrowRight size={16}
                      className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link to="/upload"
                    className="inline-flex items-center gap-2 px-9 py-3.5 rounded-xl
                      border-2 border-white/30 text-white font-semibold backdrop-blur
                      hover:bg-white/10 hover:-translate-y-0.5 transition-all duration-300">
                    Upload Resource
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* ────────────────── FOOTER TAGLINE ────────────────── */}
        <div className="text-center pb-12 text-green-400 text-sm font-medium">
          Made with <Heart size={12} className="inline text-rose-400 fill-rose-400 mx-1" />
          for students, by students.
        </div>
      </div>
    </>
  );
}