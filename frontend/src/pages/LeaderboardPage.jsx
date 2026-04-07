import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Confetti from 'react-confetti';
import { toast } from 'react-hot-toast';
import {
  Trophy,
  Award,
  Star,
  TrendingUp,
  Sparkles,
  Crown,
  Medal,
  Upload,
  MessageSquare,
  CheckCircle,
  Zap,
  ChevronUp,
  Users,
  Target,
  Gift,
  ArrowRight,
  BookOpen,
  Rocket,
  Heart,
  Gem,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return position;
}

// ─── Animation Components ─────────────────────────────────────────────────────

function ScrollReveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function GradientOrbs() {
  const mousePos = useMousePosition();

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      <div
        className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-25%',
          right: '-15%',
          transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          bottom: '-20%',
          left: '-10%',
          transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
    </div>
  );
}

function Float3D({ children, className = '', delay = 0, duration = 6 }) {
  return (
    <div
      className={className}
      style={{
        animation: `float3d ${duration}s ease-in-out ${delay}s infinite`,
      }}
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
    started.current = false;
    setCount(0);
  }, [end]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;

          const target = parseInt(end, 10) || 0;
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

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// ─── Error State Component ────────────────────────────────────────────────────

function ErrorState({ message, onRetry }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md mx-auto px-4">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-rose-100 to-pink-100 border border-rose-200 flex items-center justify-center shadow-xl shadow-rose-500/20">
          <AlertCircle size={44} className="text-rose-500" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-display font-bold text-slate-800">
            Failed to Load Leaderboard
          </h3>
          <p className="text-slate-500 text-sm">
            {message || 'Unable to fetch leaderboard data. Please try again.'}
          </p>
        </div>
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl
            bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white
            font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40
            transition-all duration-300 hover:-translate-y-1"
        >
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    </div>
  );
}

// ─── Podium Card ──────────────────────────────────────────────────────────────

function PodiumCard({ user, rank, category }) {
  const configs = {
    1: {
      height: 'h-40',
      avatarSize: 'w-24 h-24',
      avatarGradient: 'from-amber-400 via-yellow-500 to-orange-500',
      ringColor: 'ring-amber-300',
      barGradient: 'from-amber-400 via-yellow-500 to-orange-500',
      crown: true,
      nameSize: 'text-lg',
      pointsSize: 'text-sm',
      emoji: '🥇',
      label: '1st Place',
      order: 'order-2',
      mt: 'mt-0',
      glow: 'shadow-xl shadow-amber-500/30',
    },
    2: {
      height: 'h-32',
      avatarSize: 'w-20 h-20',
      avatarGradient: 'from-slate-300 via-slate-400 to-slate-500',
      ringColor: 'ring-slate-300',
      barGradient: 'from-slate-300 via-slate-400 to-slate-500',
      crown: false,
      nameSize: 'text-base',
      pointsSize: 'text-xs',
      emoji: '🥈',
      label: '2nd Place',
      order: 'order-1',
      mt: 'mt-8',
      glow: 'shadow-lg shadow-slate-400/20',
    },
    3: {
      height: 'h-28',
      avatarSize: 'w-20 h-20',
      avatarGradient: 'from-amber-600 via-orange-700 to-yellow-800',
      ringColor: 'ring-amber-500',
      barGradient: 'from-amber-600 via-orange-700 to-yellow-800',
      crown: false,
      nameSize: 'text-base',
      pointsSize: 'text-xs',
      emoji: '🥉',
      label: '3rd Place',
      order: 'order-3',
      mt: 'mt-10',
      glow: 'shadow-lg shadow-amber-600/20',
    },
  };

  const c = configs[rank];
  if (!user || !c) return null;

  const getValue = () => {
    switch (category) {
      case 'active_participants':
        return user.urgentAnswersCount || 0;
      case 'answers':
        return user.answersCount || 0;
      case 'uploads':
        return user.uploadsCount || 0;
      default:
        return user.points || 0;
    }
  };

  const getLabel = () => {
    switch (category) {
      case 'active_participants':
        return 'answers';
      case 'answers':
        return 'answers';
      case 'uploads':
        return 'uploads';
      default:
        return 'pts';
    }
  };

  const value = getValue();
  const label = getLabel();

  return (
    <ScrollReveal
      delay={rank === 1 ? 200 : rank === 2 ? 100 : 300}
      className={c.order}
    >
      <div className={`flex flex-col items-center gap-4 ${c.mt}`}>
        <div className="relative">
          {c.crown && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10 animate-bounce-slow">
              <Crown
                size={32}
                className="text-amber-400 fill-amber-400 drop-shadow-lg"
              />
            </div>
          )}

          <div
            className={`${c.avatarSize} rounded-2xl bg-gradient-to-br ${c.avatarGradient}
            flex items-center justify-center text-white font-black ${c.glow}
            ring-4 ${c.ringColor} ring-offset-4 ring-offset-white
            text-2xl transition-transform hover:scale-110 duration-300 relative overflow-hidden`}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
            <span className="relative z-10">
              {user.name?.[0]?.toUpperCase() || '?'}
            </span>
          </div>

          <div className="absolute -bottom-3 -right-3 text-2xl drop-shadow-lg">
            {c.emoji}
          </div>
        </div>

        <div className="text-center">
          <div className={`font-display font-black text-slate-800 ${c.nameSize}`}>
            {user.name?.split(' ')[0] || 'User'}
          </div>
          <div
            className={`flex items-center gap-1.5 justify-center ${c.pointsSize}
            font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600 mt-1`}
          >
            {category === 'active_participants' ? (
              <>
                <Zap size={12} className="text-fuchsia-500 fill-fuchsia-500" />
                <AnimatedCounter end={value} /> {label}
              </>
            ) : (
              <>
                <Star size={12} className="text-violet-500 fill-violet-500" />
                <AnimatedCounter end={value} /> {label}
              </>
            )}
          </div>
        </div>

        <div
          className={`${c.height} w-28 sm:w-32 rounded-t-3xl bg-gradient-to-b ${c.barGradient}
          flex flex-col items-center justify-start pt-5 shadow-xl relative overflow-hidden`}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
              backgroundSize: '8px 8px',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
          <span className="text-white text-xs font-bold relative z-10">
            {c.label}
          </span>
        </div>
      </div>
    </ScrollReveal>
  );
}

// ─── Leaderboard Row ──────────────────────────────────────────────────────────

function LeaderboardRow({ user, rank, index, category }) {
  const isTopThree = rank <= 3;

  const rankDisplay = () => {
    if (rank === 1) return <span className="text-2xl">🥇</span>;
    if (rank === 2) return <span className="text-2xl">🥈</span>;
    if (rank === 3) return <span className="text-2xl">🥉</span>;

    return (
      <span
        className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-300/60
        flex items-center justify-center text-sm font-black text-slate-600"
      >
        {rank}
      </span>
    );
  };

  const avatarGradients = [
    'from-amber-400 to-yellow-500',
    'from-slate-300 to-slate-400',
    'from-amber-600 to-orange-700',
    'from-violet-500 to-purple-600',
    'from-fuchsia-500 to-pink-600',
    'from-cyan-500 to-teal-600',
    'from-rose-500 to-pink-600',
    'from-emerald-500 to-green-600',
  ];

  const gradient =
    avatarGradients[rank - 1] || avatarGradients[rank % avatarGradients.length];

  const getValue = () => {
    switch (category) {
      case 'active_participants':
        return user.urgentAnswersCount || 0;
      case 'answers':
        return user.answersCount || 0;
      case 'uploads':
        return user.uploadsCount || 0;
      default:
        return user.points || 0;
    }
  };

  const getLabel = () => {
    switch (category) {
      case 'active_participants':
        return 'urgent ans';
      case 'answers':
        return 'answers';
      case 'uploads':
        return 'uploads';
      default:
        return 'points';
    }
  };

  const value = getValue();
  const label = getLabel();

  return (
    <ScrollReveal delay={index * 50}>
      <div
        className={`group flex items-center gap-4 sm:gap-5 p-5 sm:p-6 rounded-2xl
        transition-all duration-300 hover:bg-gradient-to-r hover:from-violet-50/50 hover:to-fuchsia-50/30 ${
          isTopThree ? 'bg-gradient-to-r from-amber-50/30 to-transparent' : ''
        }`}
      >
        <div className="w-12 flex items-center justify-center shrink-0">
          {rankDisplay()}
        </div>

        <div
          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient}
          flex items-center justify-center text-white font-black shadow-lg
          group-hover:scale-110 transition-transform duration-300 shrink-0 text-lg relative overflow-hidden`}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
          <span className="relative z-10">
            {user.name?.[0]?.toUpperCase() || '?'}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-display font-bold text-slate-800 text-base truncate">
            {user.name || 'Unknown User'}
          </div>
          <div className="text-slate-400 text-xs mt-1 truncate">
            {user.faculty || 'Student'} {user.year ? `• Year ${user.year}` : ''}
          </div>
        </div>

        {user.badges?.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            {user.badges.slice(0, 3).map((b, j) => (
              <span
                key={j}
                title={b.name || 'Badge'}
                className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-50 to-fuchsia-50 border border-violet-200/60
                  flex items-center justify-center text-sm hover:scale-110
                  transition-transform cursor-help shadow-sm"
              >
                🏅
              </span>
            ))}
            {user.badges.length > 3 && (
              <span className="text-xs text-violet-400 font-semibold">
                +{user.badges.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="text-right shrink-0">
          <div className="font-display font-black text-slate-800 text-lg">
            {value.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 justify-end text-[10px] text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600 font-bold mt-0.5">
            {category === 'active_participants' ? (
              <>
                <Zap size={10} className="text-fuchsia-500 fill-fuchsia-500" /> {label}
              </>
            ) : (
              <>
                <Star size={10} className="text-violet-500 fill-violet-500" /> {label}
              </>
            )}
          </div>
        </div>

        <div className="hidden sm:flex w-10 items-center justify-center shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 border border-emerald-200/60 flex items-center justify-center shadow-sm">
            <ChevronUp size={16} className="text-emerald-600" />
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

// ─── Points Guide Card ────────────────────────────────────────────────────────

function PointsGuide() {
  const actions = [
    {
      action: 'Upload a resource',
      pts: '+10',
      icon: Upload,
      gradient: 'from-violet-500 to-purple-600',
    },
    {
      action: 'Post a question',
      pts: '+5',
      icon: MessageSquare,
      gradient: 'from-fuchsia-500 to-pink-600',
    },
    {
      action: 'Submit an answer',
      pts: '+15',
      icon: BookOpen,
      gradient: 'from-pink-500 to-rose-600',
    },
    {
      action: 'Get Best Answer',
      pts: '+25',
      icon: CheckCircle,
      gradient: 'from-emerald-500 to-green-600',
    },
  ];

  return (
    <ScrollReveal delay={300}>
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-violet-500/5 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-violet-50/50 via-fuchsia-50/30 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Zap size={20} className="text-white" />
            </div>
            <div>
              <h2 className="font-display font-bold text-slate-800 text-lg">
                How to Earn Points
              </h2>
              <p className="text-slate-400 text-xs mt-0.5">
                Contribute and climb the leaderboard
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-3">
          {actions.map(({ action, pts, icon: Icon, gradient }, idx) => (
            <ScrollReveal key={action} delay={400 + idx * 80}>
              <div className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gradient-to-r hover:from-violet-50/50 hover:to-fuchsia-50/30 transition-all duration-300 group">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-md group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon size={18} className="text-white" />
                </div>
                <span className="flex-1 text-sm font-semibold text-slate-700">
                  {action}
                </span>
                <span className="font-display font-black text-lg text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                  {pts}
                </span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </ScrollReveal>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonRow({ index }) {
  return (
    <div
      className="flex items-center gap-5 p-6 animate-pulse"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="w-9 h-9 bg-slate-100 rounded-xl" />
      <div className="w-14 h-14 bg-gradient-to-br from-slate-100 to-slate-50 rounded-2xl" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-36 bg-slate-100 rounded-lg" />
        <div className="h-3 w-24 bg-slate-50 rounded-lg" />
      </div>
      <div className="space-y-2 text-right">
        <div className="h-5 w-20 bg-slate-100 rounded-lg ml-auto" />
        <div className="h-3 w-12 bg-slate-50 rounded-lg ml-auto" />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LeaderboardPage() {
  const [contributors, setContributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [category, setCategory] = useState('monthly');

  const fetchLeaderboard = () => {
    setLoading(true);
    setError(null);

    console.log('🔄 Fetching leaderboard for category:', category);

    axios
      .get(`/api/analytics/summary?type=${category}`)
      .then((res) => {
        console.log('✅ API Response:', res.data);
        
        const data = res.data?.topContributors || [];
        
        if (!Array.isArray(data)) {
          console.error('❌ Invalid data format:', data);
          throw new Error('Invalid data format received from server');
        }

        console.log('👥 Contributors:', data);

        // Sort based on category
        const sortedData = [...data].sort((a, b) => {
          switch (category) {
            case 'active_participants':
              return (b.urgentAnswersCount || 0) - (a.urgentAnswersCount || 0);
            case 'answers':
              return (b.answersCount || 0) - (a.answersCount || 0);
            case 'uploads':
              return (b.uploadsCount || 0) - (a.uploadsCount || 0);
            default:
              return (b.points || 0) - (a.points || 0);
          }
        });

        // Separate awarded and normal users
        const awarded = sortedData.filter((u) => u.badges?.length > 0);
        const normal = sortedData.filter((u) => !u.badges?.length);

        const finalList = [...awarded, ...normal];
        console.log('✅ Final sorted list:', finalList);
        
        setContributors(finalList);
        setLoading(false);
      })
      .catch((err) => {
        console.error('❌ API Error:', err);
        console.error('Error details:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status,
        });
        
        const errorMessage = err.response?.data?.message 
          || err.message 
          || 'Network error occurred';
        
        setError(errorMessage);
        setLoading(false);
        toast.error(`Failed to load leaderboard: ${errorMessage}`);
      });
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [category]);

  const handleEarnPoints = () => {
    toast.success('🎉 +15 points! Great job!');
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const topThree = contributors.slice(0, 3);
  
  const getTotal = () => {
    switch (category) {
      case 'active_participants':
        return contributors.reduce((sum, c) => sum + (c.urgentAnswersCount || 0), 0);
      case 'answers':
        return contributors.reduce((sum, c) => sum + (c.answersCount || 0), 0);
      case 'uploads':
        return contributors.reduce((sum, c) => sum + (c.uploadsCount || 0), 0);
      default:
        return contributors.reduce((sum, c) => sum + (c.points || 0), 0);
    }
  };

  const getTotalLabel = () => {
    switch (category) {
      case 'active_participants':
        return 'Total Urgent Answers';
      case 'answers':
        return 'Total Answers';
      case 'uploads':
        return 'Total Uploads';
      default:
        return 'Total Points';
    }
  };

  const getTopLabel = () => {
    switch (category) {
      case 'active_participants':
        return 'Top Urgent Answers';
      case 'answers':
        return 'Top Answers';
      case 'uploads':
        return 'Top Uploads';
      default:
        return 'Top Score';
    }
  };

  const getTopValue = () => {
    if (contributors.length === 0) return 0;
    switch (category) {
      case 'active_participants':
        return contributors[0]?.urgentAnswersCount || 0;
      case 'answers':
        return contributors[0]?.answersCount || 0;
      case 'uploads':
        return contributors[0]?.uploadsCount || 0;
      default:
        return contributors[0]?.points || 0;
    }
  };

  const totalValue = getTotal();
  const totalLabel = getTotalLabel();
  const topLabel = getTopLabel();
  const topValue = getTopValue();

  // Show error state
  if (error && !loading) {
    return (
      <>
        <style>{`
          @keyframes float3d {
            0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
            25% { transform: translateY(-12px) rotateX(2deg) rotateY(3deg); }
            50% { transform: translateY(-6px) rotateX(-1deg) rotateY(-2deg); }
            75% { transform: translateY(-15px) rotateX(1deg) rotateY(1deg); }
          }
        `}</style>
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
          <div className="relative overflow-hidden">
            <GradientOrbs />
            <ErrorState message={error} onRetry={fetchLeaderboard} />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          25% { transform: translateY(-12px) rotateX(2deg) rotateY(3deg); }
          50% { transform: translateY(-6px) rotateX(-1deg) rotateY(-2deg); }
          75% { transform: translateY(-15px) rotateX(1deg) rotateY(1deg); }
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(-6px); }
        }

        .animate-bounce-slow {
          animation: bounce-slow 2.5s ease-in-out infinite;
        }

        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
        {showConfetti && <Confetti />}

        <div className="relative overflow-hidden">
          <GradientOrbs />

          <div
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.06) 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />

          <Float3D
            className="absolute top-12 right-[8%] hidden lg:block"
            delay={0}
            duration={7}
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-violet-500/10 border border-violet-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Target size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">
                  Weekly Reset
                </span>
                <span className="text-xs text-slate-400">Every Monday</span>
              </div>
            </div>
          </Float3D>

          <Float3D
            className="absolute bottom-16 right-[12%] hidden lg:block"
            delay={1.5}
            duration={8}
          >
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-pink-500/10 border border-pink-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                <Gift size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">
                  Win Rewards
                </span>
                <span className="text-xs text-slate-400">
                  Exclusive badges
                </span>
              </div>
            </div>
          </Float3D>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div
                  className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full
                  bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700
                  text-sm font-semibold shadow-lg shadow-violet-500/10"
                >
                  <Sparkles size={16} className="text-amber-500 animate-pulse" />
                  Top Contributors
                </div>

                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black text-slate-900 tracking-tight leading-[1.1]">
                  <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent animate-gradient-x">
                    Leaderboard
                  </span>
                </h1>

                <p className="text-slate-500 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
                  Recognising the most
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {' '}
                    helpful members{' '}
                  </span>
                  of our academic community
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div className="flex justify-center gap-3 flex-wrap mt-8">
                {['monthly', 'all', 'answers', 'uploads', 'active_participants'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    disabled={loading}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold capitalize transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                      category === cat
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-500/30'
                        : 'bg-white text-slate-600 border-2 border-slate-200 hover:border-violet-300 hover:bg-slate-50'
                    }`}
                  >
                    {cat.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </ScrollReveal>

            {!loading && contributors.length > 0 && (
              <ScrollReveal delay={150}>
                <div className="flex flex-wrap justify-center gap-4 mt-10">
                  {[
                    {
                      icon: Users,
                      label: 'Contributors',
                      value: contributors.length,
                      gradient: 'from-violet-500 to-purple-600',
                      border: 'border-violet-200',
                    },
                    {
                      icon: Star,
                      label: totalLabel,
                      value: totalValue,
                      gradient: 'from-fuchsia-500 to-pink-600',
                      border: 'border-fuchsia-200',
                    },
                    {
                      icon: category === 'active_participants' ? Zap : Trophy,
                      label: topLabel,
                      value: topValue,
                      gradient: 'from-amber-500 to-orange-600',
                      border: 'border-amber-200',
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className={`flex items-center gap-4 px-5 py-4 rounded-2xl
                        bg-white/80 backdrop-blur-sm border ${stat.border} shadow-lg shadow-violet-500/5 shrink-0`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.gradient}
                        flex items-center justify-center shadow-md`}
                      >
                        <stat.icon size={18} className="text-white" />
                      </div>
                      <div>
                        <div className="text-2xl font-display font-black text-slate-800">
                          <AnimatedCounter end={stat.value} />
                        </div>
                        <div className="text-xs text-slate-400 font-semibold uppercase tracking-wide -mt-0.5">
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            )}
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-12">
          {!loading && topThree.length >= 3 && (
            <ScrollReveal delay={100}>
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-2xl shadow-violet-500/10 overflow-hidden p-10 sm:p-12">
                <div className="flex items-end justify-center gap-6 sm:gap-10">
                  <PodiumCard user={topThree[1]} rank={2} category={category} />
                  <PodiumCard user={topThree[0]} rank={1} category={category} />
                  <PodiumCard user={topThree[2]} rank={3} category={category} />
                </div>
              </div>
            </ScrollReveal>
          )}

          <div className="grid lg:grid-cols-[1fr,360px] gap-10">
            <div className="space-y-6">
              <ScrollReveal>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                      <TrendingUp size={18} className="text-white" />
                    </div>
                    <h2 className="font-display font-bold text-slate-800 text-2xl">
                      Full Rankings
                    </h2>
                  </div>
                  <span className="text-sm text-slate-400 font-medium">
                    {contributors.length} total
                  </span>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={100}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-violet-500/5 overflow-hidden divide-y divide-slate-100">
                  {loading ? (
                    Array(8)
                      .fill(0)
                      .map((_, i) => <SkeletonRow key={i} index={i} />)
                  ) : contributors.length === 0 ? (
                    <div className="text-center py-20 space-y-6">
                      <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center shadow-xl shadow-violet-500/20">
                        <Trophy size={44} className="text-violet-400" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-display font-bold text-slate-800">
                          No contributors yet
                        </h3>
                        <p className="text-slate-500 max-w-xs mx-auto">
                          Be the first to contribute and claim the top spot!
                        </p>
                      </div>
                      <Link
                        to="/upload"
                        className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl
                          bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white
                          font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40
                          transition-all duration-300"
                      >
                        <Upload size={16} /> Start Contributing
                      </Link>
                    </div>
                  ) : (
                    contributors.map((u, i) => (
                      <LeaderboardRow key={u._id} user={u} rank={i + 1} index={i} category={category} />
                    ))
                  )}
                </div>
              </ScrollReveal>
            </div>

            <div className="space-y-6">
              <PointsGuide />

              <ScrollReveal delay={500}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-pink-500/5 overflow-hidden">
                  <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-pink-50/50 via-rose-50/30 to-transparent">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-red-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                        <Medal size={20} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-slate-800 text-lg">
                          Badges
                        </h2>
                        <p className="text-slate-400 text-xs mt-0.5">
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
                        gradient: 'from-violet-500 to-purple-600',
                      },
                      {
                        name: 'Helpful Hero',
                        desc: 'Get 5 best answers',
                        emoji: '🦸',
                        gradient: 'from-fuchsia-500 to-pink-600',
                      },
                      {
                        name: 'Knowledge Guru',
                        desc: 'Reach 500 points',
                        emoji: '🧠',
                        gradient: 'from-emerald-500 to-green-600',
                      },
                      {
                        name: 'Star Contributor',
                        desc: 'Upload 10 verified resources',
                        emoji: '⭐',
                        gradient: 'from-amber-500 to-orange-600',
                      },
                    ].map((badge, idx) => (
                      <ScrollReveal key={badge.name} delay={600 + idx * 80}>
                        <div className="flex items-center gap-3 p-4 rounded-2xl hover:bg-gradient-to-r hover:from-violet-50/50 hover:to-fuchsia-50/30 transition-all duration-300 group">
                          <div
                            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${badge.gradient} flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform duration-300`}
                          >
                            <span className="drop-shadow-sm">{badge.emoji}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold text-slate-800">
                              {badge.name}
                            </div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              {badge.desc}
                            </div>
                          </div>
                        </div>
                      </ScrollReveal>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={700}>
                <div className="relative rounded-3xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600 animate-gradient-x" />
                  <div
                    className="absolute inset-0 opacity-10"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle, #fff 1px, transparent 1px)',
                      backgroundSize: '16px 16px',
                    }}
                  />

                  <div className="absolute top-4 left-6 w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <Gem size={20} className="text-white/70" />
                  </div>
                  <div className="absolute bottom-4 right-6 w-10 h-10 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <Heart size={16} className="text-white/70" />
                  </div>

                  <div className="relative z-10 p-8 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-lg">
                      <Rocket size={24} className="text-white" />
                    </div>
                    <h3 className="font-display font-black text-white text-2xl">
                      Ready to Compete?
                    </h3>
                    <p className="text-white/80 text-sm max-w-xs mx-auto">
                      Start contributing and climb the rankings to win exclusive
                      rewards!
                    </p>
                    <Link
                      to="/upload"
                      className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl
                        bg-white text-violet-700 font-bold shadow-2xl shadow-black/20
                        hover:-translate-y-1 transition-all duration-500"
                    >
                      Get Started
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}