import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  MessageSquare, ThumbsUp, Eye, Award, Filter, Search,
  ArrowRight, ArrowLeft, Sparkles, X,
  HelpCircle, CheckCircle, Clock, TrendingUp, Users,
  BookOpen, Zap, GraduationCap, Star, Heart, Rocket,
} from 'lucide-react';

const faculties = [
  'Engineering',
  'Science',
  'Business',
  'Medicine',
  'Arts & Humanities',
  'Law',
  'Computing',
  'Education',
];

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

function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }) {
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

  const directionStyles = {
    up: isVisible ? 'translate-y-0' : 'translate-y-8',
    down: isVisible ? 'translate-y-0' : '-translate-y-8',
    left: isVisible ? 'translate-x-0' : 'translate-x-8',
    right: isVisible ? 'translate-x-0' : '-translate-x-8',
    scale: isVisible ? 'scale-100' : 'scale-95',
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      } ${directionStyles[direction]} ${className}`}
    >
      {children}
    </div>
  );
}

function TiltCard({ children, className = '', intensity = 8 }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = useCallback(
    (e) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateX = (0.5 - y) * intensity;
      const rotateY = (x - 0.5) * intensity;
      setTransform(
        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
      );
      setGlare({ x: x * 100, y: y * 100, opacity: 0.12 });
    },
    [intensity]
  );

  const handleMouseLeave = useCallback(() => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlare({ x: 50, y: 50, opacity: 0 });
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-all duration-300 ease-out ${className}`}
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      {children}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 50%)`,
        }}
      />
    </div>
  );
}

function MagneticButton({
  children,
  className = '',
  onClick,
  disabled,
  as: Component = 'button',
  to,
  ...props
}) {
  const buttonRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!buttonRef.current || disabled) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x: x * 0.15, y: y * 0.15 });
  };

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

  const Wrapper = to ? Link : Component;

  return (
    <Wrapper
      ref={buttonRef}
      to={to}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        transition: 'transform 0.2s cubic-bezier(0.33, 1, 0.68, 1)',
      }}
      {...props}
    >
      {children}
    </Wrapper>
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
          top: '-20%',
          left: '-10%',
          transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          top: '40%',
          right: '-15%',
          transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-15"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(139,92,246,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          left: '25%',
          transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)`,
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

function SkeletonQuestion({ index }) {
  return (
    <div
      className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 p-6 space-y-4 animate-pulse shadow-lg"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div className="h-5 w-3/4 bg-gradient-to-r from-slate-100 to-slate-50 rounded-lg" />
          <div className="h-4 w-full bg-slate-50 rounded-lg" />
          <div className="h-4 w-1/2 bg-slate-50 rounded-lg" />
        </div>
        <div className="h-8 w-28 bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-xl shrink-0" />
      </div>
      <div className="flex gap-4">
        <div className="h-7 w-24 bg-violet-50 rounded-xl" />
        <div className="h-5 w-16 bg-slate-50 rounded-lg" />
        <div className="h-5 w-16 bg-slate-50 rounded-lg" />
      </div>
    </div>
  );
}

function QuestionCard({ q, index }) {
  const hasAnswer = q.answers?.some((a) => a.isBestAnswer);
  const answerCount = (q.answers?.length || 0) + (q.mcqResponses?.length || 0);
  const upvoteCount = q.upvotes?.length || 0;
  
  const getTypeConfig = (type) => {
    switch(type) {
      case 'essay': return { bg: 'from-violet-50 to-fuchsia-50', text: 'text-violet-700', border: 'border-violet-200/60', label: 'Essay' };
      case 'mcq': return { bg: 'from-cyan-50 to-blue-50', text: 'text-blue-700', border: 'border-blue-200/60', label: 'MCQ' };
      case 'multiple_choice_question': return { bg: 'from-amber-50 to-orange-50', text: 'text-amber-700', border: 'border-amber-200/60', label: 'Multiple Correct' };
      default: return { bg: 'from-slate-50 to-gray-50', text: 'text-slate-700', border: 'border-slate-200/60', label: type || 'Question' };
    }
  };
  const typeConfig = getTypeConfig(q.questionType);

  const isUrgent = q.isUrgent;

  const statusConfig = hasAnswer
    ? {
        gradient: 'from-emerald-400 via-green-500 to-teal-500',
        badge: {
          bg: 'bg-gradient-to-r from-emerald-50 to-green-50',
          text: 'text-emerald-700',
          border: 'border-emerald-200',
          icon: CheckCircle,
          label: 'Solved',
        },
      }
    : answerCount > 0
    ? {
        gradient: 'from-amber-400 via-orange-500 to-yellow-500',
        badge: {
          bg: 'bg-gradient-to-r from-amber-50 to-orange-50',
          text: 'text-amber-700',
          border: 'border-amber-200',
          icon: Clock,
          label: `${answerCount} Answer${answerCount > 1 ? 's' : ''}`,
        },
      }
    : {
        gradient: 'from-violet-400 via-fuchsia-500 to-pink-500',
        badge: {
          bg: 'bg-gradient-to-r from-violet-50 to-fuchsia-50',
          text: 'text-violet-700',
          border: 'border-violet-200',
          icon: HelpCircle,
          label: 'Unanswered',
        },
      };

  return (
    <ScrollReveal delay={index * 50}>
      <TiltCard intensity={6}>
        <Link
          to={`/questions/${q._id}`}
          className={`group block bg-white/80 backdrop-blur-sm rounded-3xl border transition-all duration-500 overflow-hidden ${
            isUrgent ? 'border-fuchsia-400 shadow-[0_0_20px_rgba(217,70,239,0.3)] hover:shadow-[0_0_30px_rgba(217,70,239,0.5)]' : 'border-slate-200/60 shadow-lg hover:shadow-2xl hover:shadow-violet-500/10'
          }`}
        >
          <div className="flex">
            <div className={`w-1.5 shrink-0 bg-gradient-to-b ${isUrgent ? 'from-fuchsia-500 via-rose-500 to-pink-600' : statusConfig.gradient}`} />

            <div className="flex-1 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-start gap-4">
                    <div
                      className={`hidden sm:flex flex-col items-center gap-1.5 w-16 shrink-0 py-3 px-2 rounded-2xl border-2 text-center transition-all duration-300 ${
                        upvoteCount > 0
                          ? 'bg-gradient-to-br from-violet-50 to-fuchsia-50 border-violet-200 shadow-sm'
                          : 'bg-slate-50/50 border-slate-200'
                      }`}
                    >
                      <ThumbsUp
                        size={16}
                        className={upvoteCount > 0 ? 'text-violet-600' : 'text-slate-400'}
                      />
                      <span
                        className={`text-lg font-black ${
                          upvoteCount > 0 ? 'text-violet-700' : 'text-slate-500'
                        }`}
                      >
                        {upvoteCount}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">votes</span>
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        {isUrgent && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white shadow-sm shadow-fuchsia-500/30 shrink-0">
                            <Zap size={10} className="fill-white" /> Urgent
                          </span>
                        )}
                        <h3 className="font-display font-bold text-slate-800 leading-snug text-lg group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600 transition-all duration-300">
                          {q.title}
                        </h3>
                      </div>
                      <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">
                        {q.content}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 mt-1">
                  <span
                    className={`inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-xl ${statusConfig.badge.bg} ${statusConfig.badge.text} border ${statusConfig.badge.border} shadow-sm`}
                  >
                    <statusConfig.badge.icon size={14} />
                    {statusConfig.badge.label}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-5 flex-wrap">
                <span className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 border border-violet-200/60 shadow-sm">
                  <GraduationCap size={12} className="text-violet-500" />
                  {q.module}
                </span>

                <span className={`inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r ${typeConfig.bg} ${typeConfig.text} border ${typeConfig.border} shadow-sm`}>
                  {typeConfig.label}
                </span>

                {q.faculty && (
                  <span className="text-xs text-slate-400 font-medium bg-slate-50 px-2.5 py-1 rounded-lg">
                    {q.faculty}
                  </span>
                )}

                <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                  <span className="sm:hidden flex items-center gap-1.5">
                    <ThumbsUp size={12} className="text-violet-400" /> {upvoteCount}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MessageSquare size={12} className="text-fuchsia-400" />
                    {answerCount}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye size={12} className="text-pink-400" />
                    {q.views || 0}
                  </span>
                </div>

                <div className="ml-auto flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center text-[11px] font-black text-white shadow-md shadow-violet-500/30">
                    {q.author?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <span className="text-xs text-slate-500 font-semibold">
                    {q.author?.name?.split(' ')[0] || 'Anonymous'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </TiltCard>
    </ScrollReveal>
  );
}

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ module: '', faculty: '', questionType: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
      };
      const res = await axios.get('/api/questions', { params });
      setQuestions(res.data.questions || []);
      setPages(res.data.pages || 1);
      setTotal(res.data.total || res.data.questions?.length || 0);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      setQuestions([]);
      setPages(1);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const hasActiveFilters = Object.values(filters).some((v) => v);

  const clearFilters = () => {
    setFilters({ module: '', faculty: '', questionType: '' });
    setPage(1);
  };

  const getPageRange = () => {
    const range = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(pages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  };

  const answeredCount = questions.filter((q) => q.answers?.some((a) => a.isBestAnswer)).length;
  const totalAnswers = questions.reduce((s, q) => s + (q.answers?.length || 0) + (q.mcqResponses?.length || 0), 0);
  const urgentCount = questions.filter((q) => q.isUrgent).length;
  const urgentQuestions = questions.filter((q) => q.isUrgent);
  const regularQuestions = questions.filter((q) => !q.isUrgent);

  return (
    <>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          25% { transform: translateY(-12px) rotateX(2deg) rotateY(3deg); }
          50% { transform: translateY(-6px) rotateX(-1deg) rotateY(-2deg); }
          75% { transform: translateY(-15px) rotateX(1deg) rotateY(1deg); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slide-down { animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          background-size: 200% 100%;
          animation: shimmer 2.5s infinite;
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

          <Float3D className="absolute top-12 right-[8%] hidden lg:block" delay={0} duration={7}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-violet-500/10 border border-violet-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Award size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Earn Points</span>
                <span className="text-xs text-slate-400">Help others & grow</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute bottom-16 right-[12%] hidden lg:block" delay={1.2} duration={8}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-pink-500/10 border border-pink-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                <Zap size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Quick Answers</span>
                <span className="text-xs text-slate-400">Average 2h response</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute top-24 left-[6%] hidden lg:block" delay={0.6} duration={9}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-fuchsia-500/10 border border-fuchsia-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                <Users size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Community</span>
                <span className="text-xs text-slate-400">1K+ active users</span>
              </div>
            </div>
          </Float3D>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
            <ScrollReveal>
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700 text-sm font-semibold shadow-lg shadow-violet-500/10">
                    <Sparkles size={16} className="text-amber-500 animate-pulse" />
                    Community Knowledge Base
                  </div>
                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black text-slate-900 tracking-tight leading-[1.1]">
                    Q&A
                    <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent animate-gradient-x">
                      Forum
                    </span>
                  </h1>
                  <p className="text-slate-500 text-lg sm:text-xl max-w-lg leading-relaxed">
                    Ask and answer module-related questions.
                    <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                      {' '}Help others{' '}
                    </span>
                    and earn contribution points.
                  </p>
                </div>

                <MagneticButton
                  to="/ask"
                  className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all duration-500 text-base overflow-hidden shrink-0"
                >
                  <div className="absolute inset-0 rounded-2xl animate-shimmer" />
                  <MessageSquare size={18} />
                  Ask Question
                  <span className="px-2 py-0.5 rounded-full bg-white/20 text-sm">+5 pts</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </MagneticButton>
              </div>
            </ScrollReveal>

            {!loading && questions.length > 0 && (
              <ScrollReveal delay={150}>
                <div className="flex gap-4 mt-10 overflow-x-auto pb-2">
                  {[
                    { icon: HelpCircle, label: 'Questions', value: total, gradient: 'from-violet-500 to-purple-600' },
                    { icon: MessageSquare, label: 'Answers', value: totalAnswers, gradient: 'from-fuchsia-500 to-pink-600' },
                    { icon: CheckCircle, label: 'Resolved', value: answeredCount, gradient: 'from-emerald-500 to-green-600' },
                    { icon: Zap, label: 'Urgent', value: urgentCount, gradient: 'from-amber-500 to-rose-600' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200 shadow-lg shrink-0 hover:shadow-xl transition-all duration-300"
                    >
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-md`}>
                        <stat.icon size={18} className="text-white" />
                      </div>
                      <div>
                        <div className="text-2xl font-display font-black text-slate-800">
                          {stat.value}
                        </div>
                        <div className="text-xs text-slate-400 font-semibold -mt-0.5">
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

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <ScrollReveal>
            <div className="flex items-center gap-3 flex-wrap">
              <MagneticButton
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2.5 px-6 py-3 rounded-2xl text-sm font-bold transition-all duration-300 ${
                  showFilters || hasActiveFilters
                    ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-xl shadow-violet-500/25'
                    : 'bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600 hover:shadow-lg'
                }`}
              >
                <Filter size={16} />
                Filters
                {hasActiveFilters && (
                  <span className="w-5 h-5 bg-white text-violet-600 rounded-full text-[10px] flex items-center justify-center font-black shadow-sm">
                    {Object.values(filters).filter((v) => v).length}
                  </span>
                )}
              </MagneticButton>

              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap">
                  {filters.module && (
                    <span className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 border border-violet-200 shadow-sm">
                      Module: {filters.module}
                      <button
                        onClick={() => {
                          setFilters((f) => ({ ...f, module: '' }));
                          setPage(1);
                        }}
                        className="text-violet-400 hover:text-pink-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {filters.faculty && (
                    <span className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-50 to-pink-50 text-fuchsia-700 border border-fuchsia-200 shadow-sm">
                      Faculty: {filters.faculty}
                      <button
                        onClick={() => {
                          setFilters((f) => ({ ...f, faculty: '' }));
                          setPage(1);
                        }}
                        className="text-fuchsia-400 hover:text-pink-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  {filters.questionType && (
                    <span className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 text-pink-700 border border-pink-200 shadow-sm">
                      Type: {filters.questionType}
                      <button
                        onClick={() => {
                          setFilters((f) => ({ ...f, questionType: '' }));
                          setPage(1);
                        }}
                        className="text-pink-400 hover:text-rose-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  )}

                  <button
                    onClick={clearFilters}
                    className="text-sm text-rose-500 hover:text-rose-600 font-bold transition-colors px-3 py-1 rounded-lg hover:bg-rose-50"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </ScrollReveal>

          {showFilters && (
            <TiltCard intensity={3}>
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 p-8 shadow-2xl shadow-violet-500/10 animate-slide-down">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                    <Filter size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-slate-800 font-display font-bold text-lg">Filter Questions</h3>
                    <p className="text-slate-400 text-sm">Narrow down your search</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                      Module Code
                    </label>
                    <div className="relative">
                      <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        className="w-full py-3.5 pl-12 pr-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 font-medium"
                        placeholder="e.g. CS3012"
                        value={filters.module}
                        onChange={(e) => {
                          setFilters((f) => ({ ...f, module: e.target.value }));
                          setPage(1);
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                      Faculty
                    </label>
                    <div className="relative">
                      <BookOpen size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <select
                        className="w-full py-3.5 pl-12 pr-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-fuchsia-400 focus:outline-none focus:ring-4 focus:ring-fuchsia-500/10 transition-all duration-300 font-medium appearance-none"
                        value={filters.faculty}
                        onChange={(e) => {
                          setFilters((f) => ({ ...f, faculty: e.target.value }));
                          setPage(1);
                        }}
                      >
                        <option value="">All Faculties</option>
                        {faculties.map((faculty) => (
                          <option key={faculty} value={faculty}>
                            {faculty}
                          </option>
                        ))}
                      </select>
                      <BookOpen size={0} className="hidden" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                      Question Type
                    </label>
                    <select
                      className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-pink-400 focus:outline-none focus:ring-4 focus:ring-pink-500/10 transition-all duration-300 font-medium appearance-none"
                      value={filters.questionType}
                      onChange={(e) => {
                        setFilters((f) => ({ ...f, questionType: e.target.value }));
                        setPage(1);
                      }}
                    >
                      <option value="">All Types</option>
                      <option value="essay">Essay</option>
                      <option value="mcq">MCQ</option>
                      <option value="multiple_choice_question">Multiple Choice Question</option>
                    </select>
                  </div>
                </div>
              </div>
            </TiltCard>
          )}

          {loading ? (
            <div className="space-y-5">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <SkeletonQuestion key={i} index={i} />
                ))}
            </div>
          ) : questions.length === 0 ? (
            <ScrollReveal>
              <div className="text-center py-24 space-y-6">
                <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center shadow-xl shadow-violet-500/20">
                  <MessageSquare size={40} className="text-violet-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-display font-bold text-slate-800">
                    No questions found
                  </h3>
                  <p className="text-slate-500 max-w-md mx-auto">
                    Try adjusting your filters or be the first to ask a question.
                  </p>
                </div>
                <MagneticButton
                  to="/ask"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all duration-300"
                >
                  <MessageSquare size={16} /> Ask a Question
                </MagneticButton>
              </div>
            </ScrollReveal>
          ) : (
            <div className="space-y-8">
              {urgentQuestions.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Zap size={20} className="text-fuchsia-500" />
                    <h2 className="text-xl font-bold text-slate-800">Urgent Questions</h2>
                  </div>
                  <div className="space-y-5">
                    {urgentQuestions.map((q, i) => (
                      <QuestionCard key={q._id} q={q} index={i} />
                    ))}
                  </div>
                </div>
              )}
              
              <div className="space-y-4">
                {urgentQuestions.length > 0 && (
                  <div className="flex items-center gap-2">
                    <MessageSquare size={20} className="text-violet-500" />
                    <h2 className="text-xl font-bold text-slate-800">Regular Questions</h2>
                  </div>
                )}
                <div className="space-y-5">
                  {regularQuestions.map((q, i) => (
                    <QuestionCard key={q._id} q={q} index={i} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {pages > 1 && (
            <ScrollReveal>
              <div className="flex flex-col items-center gap-4 pt-8">
                <div className="flex items-center gap-2">
                  <MagneticButton
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-700 text-sm font-bold hover:border-violet-300 hover:text-violet-600 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
                  >
                    <ArrowLeft size={16} /> Previous
                  </MagneticButton>

                  <div className="flex gap-1.5">
                    {getPageRange().map((p) => (
                      <MagneticButton
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-11 h-11 rounded-xl text-sm font-bold transition-all duration-300 ${
                          p === page
                            ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-xl shadow-violet-500/30 scale-110'
                            : 'bg-white/80 border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600 hover:shadow-md'
                        }`}
                      >
                        {p}
                      </MagneticButton>
                    ))}
                  </div>

                  <MagneticButton
                    onClick={() => setPage((p) => Math.min(pages, p + 1))}
                    disabled={page === pages}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-700 text-sm font-bold hover:border-violet-300 hover:text-violet-600 hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
                  >
                    Next <ArrowRight size={16} />
                  </MagneticButton>
                </div>

                <p className="text-slate-400 text-sm font-medium">
                  Showing{' '}
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {(page - 1) * 10 + 1}–{Math.min(page * 10, total)}
                  </span>{' '}
                  of{' '}
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-pink-600">
                    {total}
                  </span>{' '}
                  questions
                </p>
              </div>
            </ScrollReveal>
          )}

          {!loading && questions.length > 0 && (
            <ScrollReveal delay={200}>
              <TiltCard intensity={3}>
                <div className="relative rounded-3xl overflow-hidden mt-12">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600 animate-gradient-x" />

                  <div
                    className="absolute inset-0 opacity-10"
                    style={{
                      backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
                      backgroundSize: '24px 24px',
                    }}
                  />

                  <div className="absolute top-6 left-8 w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center animate-pulse">
                    <Star size={20} className="text-white/70" />
                  </div>
                  <div className="absolute bottom-8 right-10 w-10 h-10 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center animate-pulse">
                    <Heart size={16} className="text-white/70" />
                  </div>

                  <div className="relative z-10 px-8 sm:px-12 py-12 sm:py-16 text-center space-y-6">
                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/15 backdrop-blur-sm text-white/95 text-sm font-semibold border border-white/20">
                      <HelpCircle size={16} />
                      Have a question?
                    </div>
                    <h3 className="text-3xl sm:text-4xl font-display font-black text-white leading-tight">
                      Can't find what you're
                      <br />looking for?
                    </h3>
                    <p className="text-white/80 max-w-md mx-auto text-lg">
                      Ask your own question and get answers from fellow students.
                      <span className="font-bold text-white"> Earn +5 points</span> for every question.
                    </p>
                    <MagneticButton
                      to="/ask"
                      className="group inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-white text-violet-700 font-bold text-lg shadow-2xl shadow-black/20 hover:shadow-3xl hover:-translate-y-1 transition-all duration-500"
                    >
                      <Rocket size={20} />
                      Ask a Question
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </MagneticButton>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          )}
        </div>
      </div>
    </>
  );
}