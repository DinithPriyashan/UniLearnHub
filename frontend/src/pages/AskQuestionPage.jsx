import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  MessageSquare, AlertCircle, Send, Sparkles, ArrowRight,
  HelpCircle, BookOpen, GraduationCap, ChevronDown, X,
  Lightbulb, Star, Zap, CheckCircle, Award, TrendingUp,
  Users, Heart, Target, Rocket
} from 'lucide-react';

const faculties = ['Engineering', 'Science', 'Business', 'Medicine', 'Arts & Humanities', 'Law', 'Computing', 'Education'];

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
      className={`transition-all duration-700 ease-out ${isVisible ? 'opacity-100' : 'opacity-0'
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

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * intensity;
    const rotateY = (x - 0.5) * intensity;
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`);
    setGlare({ x: x * 100, y: y * 100, opacity: 0.1 });
  }, [intensity]);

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
        className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 50%)`,
        }}
      />
    </div>
  );
}

function MagneticButton({ children, className = '', onClick, disabled, type = 'button', ...props }) {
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

  return (
    <button
      ref={buttonRef}
      type={type}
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
    </button>
  );
}

function GradientOrbs() {
  const mousePos = useMousePosition();

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-15%',
          left: '-5%',
          transform: `translate(${mousePos.x * 25}px, ${mousePos.y * 25}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          top: '50%',
          right: '-10%',
          transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[350px] h-[350px] rounded-full blur-3xl opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(139,92,246,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          left: '20%',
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

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AskQuestionPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [pendingForm, setPendingForm] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', module: '', faculty: '', year: '1' });
  const [charCount, setCharCount] = useState(0);

  const tips = [
    { icon: Target, text: 'Be specific about what you need help with' },
    { icon: BookOpen, text: 'Include relevant context or code examples' },
    { icon: Lightbulb, text: 'Mention what you\'ve already tried' },
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/questions', form);
      if (res.data.hasSimilar) {
        setSimilar(res.data.similar);
        setPendingForm(form);
        setLoading(false);
        return;
      }
      toast.success('Question posted! +5 points');
      navigate(`/questions/${res.data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post');
    } finally {
      setLoading(false);
    }
  };

  const handleForce = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/questions/force', pendingForm);
      toast.success('Question posted! +5 points');
      navigate(`/questions/${res.data.question._id}`);
    } catch {
      toast.error('Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          25% { transform: translateY(-10px) rotateX(2deg) rotateY(3deg); }
          50% { transform: translateY(-5px) rotateX(-1deg) rotateY(-2deg); }
          75% { transform: translateY(-12px) rotateX(1deg) rotateY(1deg); }
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          background-size: 200% 100%;
          animation: shimmer 2.5s infinite;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slide-down { animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1); }

        @keyframes fadeScale {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-scale { animation: fadeScale 0.4s cubic-bezier(0.16, 1, 0.3, 1); }

        @keyframes pulse-border {
          0%, 100% { border-color: rgba(139,92,246,0.3); }
          50% { border-color: rgba(217,70,239,0.6); }
        }
        .animate-pulse-border { animation: pulse-border 2s ease-in-out infinite; }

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
        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden">
          <GradientOrbs />

          {/* Grid pattern */}
          <div className="absolute inset-0 -z-10" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.06) 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }} />

          {/* Floating elements */}
          <Float3D className="absolute top-16 right-[10%] hidden lg:block" delay={0} duration={7}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-violet-500/10 border border-violet-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Users size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Community Help</span>
                <span className="text-xs text-slate-400">Get answers fast</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute bottom-16 right-[15%] hidden lg:block" delay={1.2} duration={8}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-pink-500/10 border border-pink-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                <Award size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">+5 Points</span>
                <span className="text-xs text-slate-400">For asking</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute top-24 left-[8%] hidden lg:block" delay={0.6} duration={9}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-fuchsia-500/10 border border-fuchsia-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                <Lightbulb size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Learn Together</span>
                <span className="text-xs text-slate-400">Share knowledge</span>
              </div>
            </div>
          </Float3D>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full
                  bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700
                  text-sm font-semibold shadow-lg shadow-violet-500/10">
                  <HelpCircle size={16} className="text-fuchsia-500" />
                  Community Q&A
                  <span className="flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-violet-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                  </span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black
                  text-slate-900 tracking-tight leading-[1.1]">
                  Ask a
                  <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 
                    bg-clip-text text-transparent animate-gradient-x">
                    Question
                  </span>
                </h1>
                <p className="text-slate-500 text-lg sm:text-xl max-w-lg mx-auto leading-relaxed">
                  Get help from the community and
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {' '}earn +5 points{' '}
                  </span>
                  for every question
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* ── Main Content ── */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-4 pb-20">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Tips Sidebar */}
            <ScrollReveal delay={100} className="lg:col-span-1 order-2 lg:order-1">
              <div className="space-y-4 lg:sticky lg:top-8">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 shadow-lg shadow-violet-500/5 p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-md shadow-violet-500/30">
                      <Sparkles size={16} className="text-white" />
                    </div>
                    <h3 className="font-bold text-slate-800">Pro Tips</h3>
                  </div>
                  <div className="space-y-3">
                    {tips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-violet-50/50 to-fuchsia-50/30 border border-violet-100/60">
                        <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                          <tip.icon size={14} className="text-violet-500" />
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{tip.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stats Card */}
                <div className="bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 rounded-2xl p-5 shadow-xl shadow-violet-500/20">
                  <div className="text-white/90 space-y-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={18} />
                      <span className="font-bold">Question Stats</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                        <div className="text-2xl font-black">89%</div>
                        <div className="text-xs text-white/70">Get Answered</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                        <div className="text-2xl font-black">&lt;2h</div>
                        <div className="text-xs text-white/70">Avg Response</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Main Form */}
            <ScrollReveal delay={150} className="lg:col-span-2 order-1 lg:order-2">
              <TiltCard intensity={3}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-2xl shadow-violet-500/10 overflow-hidden">
                  {/* Similar Questions Warning */}
                  {similar.length > 0 && (
                    <div className="p-6 bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-b border-amber-200 animate-slide-down">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                          <AlertCircle size={20} className="text-white" />
                        </div>
                        <div className="flex-1 space-y-3">
                          <div>
                            <h3 className="font-bold text-amber-800">Similar questions found!</h3>
                            <p className="text-sm text-amber-600 mt-0.5">Check if these answer your question:</p>
                          </div>
                          <div className="space-y-2">
                            {similar.map(q => (
                              <Link
                                key={q._id}
                                to={`/questions/${q._id}`}
                                className="group flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-amber-200 hover:border-violet-300 hover:shadow-md transition-all duration-300"
                              >
                                <MessageSquare size={14} className="text-amber-500 group-hover:text-violet-500 transition-colors" />
                                <span className="text-sm font-medium text-slate-700 group-hover:text-violet-700 transition-colors flex-1">{q.title}</span>
                                <ArrowRight size={14} className="text-slate-400 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
                              </Link>
                            ))}
                          </div>
                          <div className="flex gap-3 pt-2">
                            <MagneticButton
                              onClick={handleForce}
                              disabled={loading}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-bold text-sm shadow-lg shadow-violet-500/30 hover:shadow-xl transition-all duration-300"
                            >
                              <Send size={14} />
                              Post Anyway
                            </MagneticButton>
                            <MagneticButton
                              onClick={() => setSimilar([])}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-700 font-bold text-sm hover:border-violet-300 hover:text-violet-700 transition-all duration-300"
                            >
                              <X size={14} />
                              Edit Question
                            </MagneticButton>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {/* Title */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        <HelpCircle size={14} className="text-violet-500" />
                        Question Title
                        <span className="text-pink-500">*</span>
                      </label>
                      <input
                        className="w-full py-4 px-5 text-base rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                        placeholder="e.g. How does dynamic programming differ from greedy algorithms?"
                        required
                        value={form.title}
                        onChange={e => setForm({ ...form, title: e.target.value })}
                      />
                      <p className="text-xs text-slate-400 pl-1">Be specific and imagine you're asking another person</p>
                    </div>

                    {/* Details */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <BookOpen size={14} className="text-fuchsia-500" />
                          Details
                          <span className="text-pink-500">*</span>
                        </label>
                        <span className={`text-xs font-medium ${charCount > 500 ? 'text-violet-600' : 'text-slate-400'}`}>
                          {charCount} characters
                        </span>
                      </div>
                      <textarea
                        className="w-full py-4 px-5 text-base rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 h-44 resize-none focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                        placeholder="Explain your question in detail. Include any code, error messages, or what you've already tried..."
                        required
                        value={form.content}
                        onChange={e => {
                          setForm({ ...form, content: e.target.value });
                          setCharCount(e.target.value.length);
                        }}
                      />
                    </div>

                    {/* Module & Faculty */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <GraduationCap size={14} className="text-pink-500" />
                          Module
                          <span className="text-pink-500">*</span>
                        </label>
                        <input
                          className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                          placeholder="e.g. CS3012"
                          required
                          value={form.module}
                          onChange={e => setForm({ ...form, module: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <BookOpen size={14} className="text-violet-500" />
                          Faculty
                        </label>
                        <div className="relative">
                          <select
                            className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                            value={form.faculty}
                            onChange={e => setForm({ ...form, faculty: e.target.value })}
                          >
                            <option value="">Select Faculty</option>
                            {faculties.map(f => <option key={f} value={f}>{f}</option>)}
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Points Info */}
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-violet-50 via-fuchsia-50 to-pink-50 border border-violet-200/60">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                        <Star size={22} className="text-white fill-white/50" />
                      </div>
                      <div>
                        <p className="font-bold text-violet-800">Earn +5 Points</p>
                        <p className="text-sm text-violet-600">For posting a quality question</p>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <MagneticButton
                      type="submit"
                      disabled={loading}
                      className={`group relative w-full py-5 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 transition-all duration-500 overflow-hidden ${loading
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-2xl shadow-violet-500/30 hover:shadow-3xl hover:shadow-violet-500/40 hover:-translate-y-1'
                        }`}
                    >
                      {!loading && (
                        <div className="absolute inset-0 animate-shimmer" />
                      )}
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Rocket size={20} />
                          Post Question
                          <span className="px-2 py-0.5 rounded-full bg-white/20 text-sm">+5 pts</span>
                          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </MagneticButton>
                  </form>
                </div>
              </TiltCard>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </>
  );
}