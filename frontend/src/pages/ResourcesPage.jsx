import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BookOpen, Download, Shield, ShoppingCart, FileText,
  SlidersHorizontal, Search, Star, Lock, CheckCircle, X,
  ArrowRight, ArrowLeft, Sparkles, Filter, Eye, TrendingUp,
  ChevronDown, Package, Zap, GraduationCap, Heart, Crown,
  Flame, Grid3X3, LayoutGrid, List, RefreshCw
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_TABS = [
  { value: '',             label: 'All Resources', icon: '✨', color: 'violet'  },
  { value: 'lecture_note', label: 'Lecture Notes', icon: '📝', color: 'fuchsia' },
  { value: 'past_paper',   label: 'Past Papers',   icon: '📄', color: 'pink'    },
  { value: 'slide',        label: 'Slides',        icon: '🖥️',  color: 'purple'  },
];

const FACULTIES = [
  'Computing', 'Engineering', 'Science', 'Business', 'Medicine', 'Law', 'Arts & Humanities', 'Education',
];

const TYPE_STYLE = {
  lecture_note: { 
    bg: 'bg-fuchsia-50',  
    text: 'text-fuchsia-600', 
    border: 'border-fuchsia-200', 
    gradient: 'from-fuchsia-500 to-pink-600', 
    glow: 'shadow-fuchsia-500/20',
    label: 'Lecture Note' 
  },
  past_paper: { 
    bg: 'bg-violet-50',   
    text: 'text-violet-600',   
    border: 'border-violet-200',   
    gradient: 'from-violet-500 to-purple-600',  
    glow: 'shadow-violet-500/20',
    label: 'Past Paper'   
  },
  slide: { 
    bg: 'bg-pink-50',    
    text: 'text-pink-600',    
    border: 'border-pink-200',    
    gradient: 'from-pink-500 to-rose-600',     
    glow: 'shadow-pink-500/20',
    label: 'Slide'        
  },
  other: { 
    bg: 'bg-purple-50',    
    text: 'text-purple-600',    
    border: 'border-purple-200',    
    gradient: 'from-purple-500 to-indigo-600',     
    glow: 'shadow-purple-500/20',
    label: 'Other'        
  },
};

const TYPE_ICON = {
  lecture_note: '📝',
  past_paper:   '📄',
  slide:        '🖥️',
  other:        '📎',
};

const STRIP_COLORS = {
  lecture_note: 'from-fuchsia-400 via-pink-500 to-rose-500',
  past_paper:   'from-violet-400 via-purple-500 to-fuchsia-500',
  slide:        'from-pink-400 via-rose-500 to-red-500',
  other:        'from-purple-400 via-violet-500 to-indigo-500',
};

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
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      } ${directionStyles[direction]} ${className}`}
    >
      {children}
    </div>
  );
}

function TiltCard({ children, className = '', intensity = 10 }) {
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
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`);
    setGlare({ x: x * 100, y: y * 100, opacity: 0.15 });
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
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 50%)`,
        }}
      />
    </div>
  );
}

function MagneticButton({ children, className = '', onClick, disabled, ...props }) {
  const buttonRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!buttonRef.current || disabled) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x: x * 0.2, y: y * 0.2 });
  };

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

  return (
    <button
      ref={buttonRef}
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
        className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-20%',
          left: '-10%',
          transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div 
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          top: '30%',
          right: '-15%',
          transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div 
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(139,92,246,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          left: '30%',
          transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const TrustBar = ({ score }) => (
  <div className="h-2 rounded-full bg-gradient-to-r from-slate-100 to-slate-200 overflow-hidden shadow-inner">
    <div
      className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
      style={{
        width: `${score}%`,
        background: score >= 70
          ? 'linear-gradient(90deg, #8b5cf6, #d946ef, #ec4899)'
          : score >= 40
            ? 'linear-gradient(90deg, #f59e0b, #f97316)'
            : 'linear-gradient(90deg, #ef4444, #f43f5e)',
      }}
    >
      <div className="absolute inset-0 animate-shimmer-bar" />
    </div>
  </div>
);

const Stars = ({ rating }) => {
  if (!rating) return null;
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={12}
          className={`transition-all duration-300 ${
            i <= Math.round(rating)
              ? 'text-amber-400 fill-amber-400 drop-shadow-sm'
              : 'text-slate-200'
          }`}
        />
      ))}
      <span className="text-slate-500 text-xs font-semibold ml-1.5 bg-slate-50 px-1.5 py-0.5 rounded">
        {rating.toFixed(1)}
      </span>
    </div>
  );
};

const ResourceCard = ({ r, cart, addToCart, isPurchased, index }) => {
  const ts = TYPE_STYLE[r.type] || TYPE_STYLE.other;
  const stripColor = STRIP_COLORS[r.type] || STRIP_COLORS.other;
  const alreadyInCart = cart.some(c => c._id === r._id);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <ScrollReveal delay={index * 50}>
      <TiltCard intensity={8}>
        <div 
          className="group relative bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60
            flex flex-col overflow-hidden shadow-lg hover:shadow-2xl
            transition-all duration-500 h-full"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Animated gradient border */}
          <div className={`absolute inset-0 rounded-3xl p-[1px] bg-gradient-to-br ${ts.gradient} opacity-0 
            group-hover:opacity-100 transition-opacity duration-500 -z-10`} />
          
          {/* Gradient top strip */}
          <div className={`h-1.5 w-full bg-gradient-to-r ${stripColor} relative overflow-hidden`}>
            <div className="absolute inset-0 animate-shimmer-bar" />
          </div>

          {/* Hover gradient overlay */}
          <div className={`absolute inset-0 bg-gradient-to-br ${ts.gradient}
            opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500 pointer-events-none rounded-3xl`} />

          {/* Floating badge for premium/verified */}
          {(r.isPremium || r.isVerified) && (
            <div className="absolute top-4 right-4 flex flex-col gap-1.5 z-10">
              {r.isVerified && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold
                  px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 
                  text-white shadow-lg shadow-emerald-500/30 animate-pulse-slow">
                  <CheckCircle size={10} /> Verified
                </span>
              )}
              {r.isPremium && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold
                  px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 
                  text-white shadow-lg shadow-amber-500/30">
                  <Crown size={10} /> Premium
                </span>
              )}
            </div>
          )}

          <div className="p-6 flex flex-col flex-1 gap-4 relative">
            {/* Type badge */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold
                px-3 py-1.5 rounded-xl ${ts.bg} ${ts.text} border ${ts.border}
                shadow-sm ${ts.glow} transition-all duration-300 
                group-hover:scale-105 group-hover:shadow-md`}>
                <span className="text-sm">{TYPE_ICON[r.type]}</span>
                {ts.label}
              </span>
            </div>

            {/* Title */}
            <Link
              to={`/resources/${r._id}`}
              className="font-display font-bold text-slate-800 leading-snug text-lg
                group-hover:text-transparent group-hover:bg-clip-text 
                group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600
                transition-all duration-300 line-clamp-2 flex-1"
            >
              {r.title}
            </Link>

            {/* Module + Meta */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold
                text-violet-700 bg-gradient-to-r from-violet-50 to-fuchsia-50 
                px-3 py-1.5 rounded-xl border border-violet-200/60 shadow-sm">
                <GraduationCap size={12} className="text-violet-500" />
                {r.module}
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-2 font-medium">
                <span className="bg-slate-50 px-2 py-0.5 rounded-md">{r.faculty}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span>Year {r.year}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span>Sem {r.semester}</span>
              </div>
            </div>

            {/* Tags */}
            {r.moduleTags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {r.moduleTags.slice(0, 3).map(t => (
                  <span key={t} className="text-[10px] font-semibold px-2.5 py-1 rounded-lg
                    bg-gradient-to-r from-slate-50 to-slate-100 text-slate-500 
                    border border-slate-200/60 hover:border-violet-300 hover:text-violet-600
                    transition-all duration-200 cursor-default">
                    #{t}
                  </span>
                ))}
                {r.moduleTags.length > 3 && (
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg
                    bg-violet-50 text-violet-400 border border-violet-200/60">
                    +{r.moduleTags.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Stars */}
            {r.avgRating > 0 && <Stars rating={r.avgRating} />}

            {/* Trust + downloads */}
            <div className="mt-auto space-y-3 pt-3 border-t border-slate-100">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-2 text-slate-400 font-medium">
                  <Download size={12} className="text-violet-400" />
                  <span className="text-slate-600 font-semibold">{r.downloads?.toLocaleString()}</span> downloads
                </span>
                <span className={`font-black text-sm px-2 py-0.5 rounded-lg ${
                  r.trustScore >= 80 ? 'bg-violet-50 text-violet-600' :
                  r.trustScore >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                }`}>
                  {r.trustScore}
                  <span className="text-[10px] font-medium opacity-60">/100</span>
                </span>
              </div>
              <TrustBar score={r.trustScore} />
            </div>

            {/* Action buttons */}
            <div className="pt-2">
              {r.isPremium ? (
                isPurchased ? (
                  <MagneticButton
                    onClick={() => window.open(r.fileUrl, '_blank')}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl
                      bg-gradient-to-r from-emerald-500 via-green-500 to-teal-600 text-white text-sm
                      font-bold shadow-lg shadow-emerald-500/30
                      hover:shadow-xl hover:shadow-emerald-500/40 transition-all duration-300"
                  >
                    <Download size={14} /> Download Now
                  </MagneticButton>
                ) : (
                  <div className="flex gap-3 items-center">
                    <span className="text-base font-black bg-gradient-to-r from-amber-500 to-orange-600 
                      bg-clip-text text-transparent">
                      LKR {r.price}
                    </span>
                    <MagneticButton
                      onClick={() => { addToCart(r); toast.success('Added to cart!'); }}
                      disabled={alreadyInCart}
                      className={`flex-1 flex items-center justify-center gap-2 py-3
                        rounded-2xl text-sm font-bold transition-all duration-300 ${
                          alreadyInCart
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 text-white shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40'
                        }`}
                    >
                      <ShoppingCart size={14} />
                      {alreadyInCart ? 'In Cart' : 'Add to Cart'}
                    </MagneticButton>
                  </div>
                )
              ) : (
                <Link to={`/resources/${r._id}`}>
                  <MagneticButton
                    className="group/btn flex items-center justify-center gap-2 w-full py-3
                      rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100 border-2 border-slate-200 
                      text-slate-700 text-sm font-bold hover:border-violet-300 hover:from-violet-50 hover:to-fuchsia-50
                      hover:text-violet-700 transition-all duration-300"
                  >
                    <Eye size={14} />
                    View & Download
                    <ArrowRight size={12} className="group-hover/btn:translate-x-1 transition-transform" />
                  </MagneticButton>
                </Link>
              )}
            </div>
          </div>
        </div>
      </TiltCard>
    </ScrollReveal>
  );
};

// ─── Skeleton Card ────────────────────────────────────────────────────────────

const SkeletonCard = ({ index }) => (
  <div 
    className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 overflow-hidden shadow-lg"
    style={{ animationDelay: `${index * 100}ms` }}
  >
    <div className="h-1.5 w-full bg-gradient-to-r from-violet-200 via-fuchsia-200 to-pink-200 animate-pulse" />
    <div className="p-6 space-y-4">
      <div className="flex gap-2">
        <div className="h-8 w-28 bg-gradient-to-r from-slate-100 to-slate-50 rounded-xl animate-pulse" />
      </div>
      <div className="space-y-2">
        <div className="h-5 w-full bg-gradient-to-r from-slate-100 to-slate-50 rounded-lg animate-pulse" />
        <div className="h-5 w-3/4 bg-slate-50 rounded-lg animate-pulse" />
      </div>
      <div className="h-8 w-32 bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-xl animate-pulse" />
      <div className="flex gap-2">
        <div className="h-6 w-16 bg-slate-50 rounded-lg animate-pulse" />
        <div className="h-6 w-16 bg-slate-50 rounded-lg animate-pulse" />
      </div>
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <div className="flex justify-between">
          <div className="h-4 w-28 bg-slate-50 rounded animate-pulse" />
          <div className="h-4 w-12 bg-violet-50 rounded-lg animate-pulse" />
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full animate-pulse" />
      </div>
      <div className="h-12 w-full bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl animate-pulse mt-2" />
    </div>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ResourcesPage() {
  const { user, cart, addToCart } = useAuth();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const [activeType, setActiveType] = useState('');
  const [facultySearch, setFacultySearch] = useState('');
  const [filters, setFilters] = useState({
    faculty: '', year: '', semester: '', isPremium: '', sortBy: '-createdAt',
  });

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page, limit: 12,
        ...(activeType        ? { type: activeType }            : {}),
        ...(filters.faculty   ? { faculty: filters.faculty }    : {}),
        ...(filters.year      ? { year: filters.year }          : {}),
        ...(filters.semester  ? { semester: filters.semester }  : {}),
        ...(filters.isPremium ? { isPremium: filters.isPremium }: {}),
      };
      const res = await axios.get('/api/resources', { params });
      setResources(res.data.resources);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load resources');
    } finally {
      setLoading(false);
    }
  }, [page, activeType, filters]);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const handleTypeTab = (val) => { setActiveType(val); setPage(1); };
  const handleFilter = (key, val) => { setFilters(f => ({ ...f, [key]: val })); setPage(1); };

  const clearFilters = () => {
    setFilters({ faculty: '', year: '', semester: '', isPremium: '', sortBy: '-createdAt' });
    setFacultySearch('');
    setPage(1);
  };

  const hasActiveFilters = Object.entries(filters).some(([k, v]) => k !== 'sortBy' && v);

  const isPurchased = (r) =>
    user?.purchasedResources?.some(p => (p._id || p) === r._id);

  const getPageRange = () => {
    const range = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(pages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  };

  return (
    <>
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-16px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slide-down { animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1); }

        @keyframes fadeScale {
          from { opacity: 0; transform: scale(0.9); }
          to   { opacity: 1; transform: scale(1); }
        }
        .animate-fade-scale { animation: fadeScale 0.5s cubic-bezier(0.16, 1, 0.3, 1); }

        @keyframes shimmer-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer-bar {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%);
          animation: shimmer-bar 2s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }

        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-pulse-slow { animation: pulse-slow 2s ease-in-out infinite; }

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
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.07) 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }} />

          {/* Decorative elements */}
          <div className="absolute top-20 left-10 w-20 h-20 rounded-full bg-gradient-to-br from-violet-400/20 to-fuchsia-400/20 blur-2xl animate-float" />
          <div className="absolute bottom-10 right-20 w-32 h-32 rounded-full bg-gradient-to-br from-pink-400/20 to-rose-400/20 blur-2xl animate-float" style={{ animationDelay: '2s' }} />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
            <ScrollReveal>
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full
                    bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700
                    text-sm font-semibold shadow-lg shadow-violet-500/10">
                    <Sparkles size={16} className="text-amber-500 animate-pulse" />
                    Academic Resources
                    <span className="flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-violet-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                    </span>
                  </div>
                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black
                    text-slate-900 tracking-tight leading-[1.1]">
                    Discover
                    <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 
                      bg-clip-text text-transparent animate-gradient-x">
                      Resources
                    </span>
                  </h1>
                  <p className="text-slate-500 text-lg sm:text-xl max-w-xl leading-relaxed">
                    Browse lecture notes, past papers & slides — 
                    <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                      {' '}{total.toLocaleString()}{' '}
                    </span>
                    resources available
                  </p>
                  
                  {/* Quick stats */}
                  <div className="flex items-center gap-6 pt-2">
                    {[
                      { icon: BookOpen, label: 'Notes', value: '2K+', color: 'text-violet-500' },
                      { icon: FileText, label: 'Papers', value: '1K+', color: 'text-fuchsia-500' },
                      { icon: TrendingUp, label: 'This Week', value: '+120', color: 'text-pink-500' },
                    ].map((stat, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <stat.icon size={16} className={stat.color} />
                        <span className="font-bold text-slate-700">{stat.value}</span>
                        <span className="text-slate-400 hidden sm:inline">{stat.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {user && (
                  <Link to="/upload">
                    <MagneticButton className="group relative inline-flex items-center gap-3 px-8 py-4
                      rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600
                      text-white font-bold shadow-xl shadow-violet-500/30
                      hover:shadow-2xl hover:shadow-violet-500/40
                      transition-all duration-500 text-base overflow-hidden">
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r 
                        from-transparent via-white/20 to-transparent animate-shimmer-bar" />
                      <BookOpen size={18} />
                      Upload Resource
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </MagneticButton>
                  </Link>
                )}
              </div>
            </ScrollReveal>

            {/* ── Type Tabs ── */}
            <ScrollReveal delay={150}>
              <div className="flex flex-wrap items-center gap-3 mt-10">
                <div className="flex gap-2 overflow-x-auto pb-2 flex-1
                  scrollbar-thin scrollbar-thumb-violet-200 scrollbar-track-transparent">
                  {TYPE_TABS.map((tab, i) => (
                    <MagneticButton
                      key={tab.value}
                      onClick={() => handleTypeTab(tab.value)}
                      className={`group relative flex items-center gap-2.5 px-6 py-3.5
                        rounded-2xl text-sm font-bold whitespace-nowrap
                        transition-all duration-300 ${
                          activeType === tab.value
                            ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-xl shadow-violet-500/25'
                            : 'bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600 hover:shadow-lg'
                        }`}
                    >
                      <span className="text-lg">{tab.icon}</span>
                      {tab.label}
                      {activeType === tab.value && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full shadow-md flex items-center justify-center">
                          <CheckCircle size={8} className="text-violet-600" />
                        </span>
                      )}
                    </MagneticButton>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {/* View toggle */}
                  <div className="hidden sm:flex items-center bg-white/80 backdrop-blur-sm rounded-xl border-2 border-slate-200 p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-all ${
                        viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Grid3X3 size={16} />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-all ${
                        viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <List size={16} />
                    </button>
                  </div>

                  <MagneticButton
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm
                      font-bold transition-all duration-300 ${
                        showFilters || hasActiveFilters
                          ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-xl shadow-violet-500/25'
                          : 'bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600'
                      }`}
                  >
                    <Filter size={16} />
                    Filters
                    {hasActiveFilters && (
                      <span className="w-5 h-5 bg-white text-violet-600 rounded-full text-[10px] 
                        flex items-center justify-center font-black shadow-sm">
                        {Object.values(filters).filter((v, i) => i < 4 && v).length}
                      </span>
                    )}
                  </MagneticButton>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* ── Filter Panel ── */}
          {showFilters && (
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 p-8
              shadow-2xl shadow-violet-500/10 space-y-6 animate-slide-down">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 
                    flex items-center justify-center shadow-lg shadow-violet-500/30">
                    <SlidersHorizontal size={18} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-slate-800 font-display font-bold text-lg">
                      Filter Resources
                    </h3>
                    <p className="text-slate-400 text-xs">Narrow down your search</p>
                  </div>
                </div>
                {hasActiveFilters && (
                  <MagneticButton
                    onClick={clearFilters}
                    className="flex items-center gap-2 text-sm font-bold
                      text-rose-600 hover:text-rose-700 bg-rose-50 px-4 py-2.5
                      rounded-xl border border-rose-200 hover:border-rose-300
                      hover:shadow-lg transition-all duration-300"
                  >
                    <RefreshCw size={14} /> Reset All
                  </MagneticButton>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                {/* Faculty search */}
                <div className="sm:col-span-2 space-y-3">
                  <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                    Faculty
                  </label>
                  <div className="relative group">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 
                      group-focus-within:text-violet-500 transition-colors" />
                    <input
                      className="w-full py-3.5 pl-12 pr-4 text-sm rounded-2xl border-2
                        border-slate-200 bg-white text-slate-800
                        placeholder-slate-400 focus:border-violet-400 
                        focus:outline-none focus:ring-4 focus:ring-violet-500/10
                        transition-all duration-300 font-medium"
                      placeholder="Search faculty..."
                      value={facultySearch}
                      onChange={e => {
                        setFacultySearch(e.target.value);
                        handleFilter('faculty', e.target.value);
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {FACULTIES.map(f => (
                      <button
                        key={f}
                        onClick={() => { setFacultySearch(f); handleFilter('faculty', f); }}
                        className={`text-xs font-bold px-4 py-2 rounded-xl
                          transition-all duration-300 ${
                            filters.faculty === f
                              ? 'bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white shadow-lg shadow-violet-500/25'
                              : 'bg-white text-slate-600 border-2 border-slate-200 hover:border-violet-300 hover:text-violet-600 hover:shadow-md'
                          }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Year */}
                <div className="space-y-3">
                  <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                    Year
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-3.5 px-4 text-sm rounded-2xl border-2
                        border-slate-200 bg-white text-slate-800
                        focus:border-violet-400 focus:outline-none
                        focus:ring-4 focus:ring-violet-500/10 transition-all
                        duration-300 appearance-none cursor-pointer font-medium"
                      value={filters.year}
                      onChange={e => handleFilter('year', e.target.value)}
                    >
                      <option value="">All Years</option>
                      {[1, 2, 3, 4, 5].map(y => (
                        <option key={y} value={y}>Year {y}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Semester */}
                <div className="space-y-3">
                  <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                    Semester
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-3.5 px-4 text-sm rounded-2xl border-2
                        border-slate-200 bg-white text-slate-800
                        focus:border-violet-400 focus:outline-none
                        focus:ring-4 focus:ring-violet-500/10 transition-all
                        duration-300 appearance-none cursor-pointer font-medium"
                      value={filters.semester}
                      onChange={e => handleFilter('semester', e.target.value)}
                    >
                      <option value="">All Semesters</option>
                      <option value="1">Semester 1</option>
                      <option value="2">Semester 2</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Access */}
                <div className="space-y-3">
                  <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">
                    Access
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-3.5 px-4 text-sm rounded-2xl border-2
                        border-slate-200 bg-white text-slate-800
                        focus:border-violet-400 focus:outline-none
                        focus:ring-4 focus:ring-violet-500/10 transition-all
                        duration-300 appearance-none cursor-pointer font-medium"
                      value={filters.isPremium}
                      onChange={e => handleFilter('isPremium', e.target.value)}
                    >
                      <option value="">All</option>
                      <option value="false">Free Only</option>
                      <option value="true">Premium Only</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Active Filter Pills ── */}
          {hasActiveFilters && (
            <ScrollReveal>
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-slate-400 text-sm font-semibold flex items-center gap-2">
                  <Filter size={14} className="text-violet-400" />
                  Active Filters:
                </span>
                {filters.faculty && (
                  <span className="inline-flex items-center gap-2 text-sm font-bold
                    px-4 py-2 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 
                    text-violet-700 border border-violet-200 animate-fade-scale shadow-sm">
                    {filters.faculty}
                    <button
                      onClick={() => { setFacultySearch(''); handleFilter('faculty', ''); }}
                      className="text-violet-400 hover:text-violet-600 transition-colors hover:scale-110">
                      <X size={14} />
                    </button>
                  </span>
                )}
                {filters.year && (
                  <span className="inline-flex items-center gap-2 text-sm font-bold
                    px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-50 to-pink-50 
                    text-fuchsia-700 border border-fuchsia-200 animate-fade-scale shadow-sm">
                    Year {filters.year}
                    <button onClick={() => handleFilter('year', '')}
                      className="text-fuchsia-400 hover:text-fuchsia-600 transition-colors hover:scale-110">
                      <X size={14} />
                    </button>
                  </span>
                )}
                {filters.semester && (
                  <span className="inline-flex items-center gap-2 text-sm font-bold
                    px-4 py-2 rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 
                    text-pink-700 border border-pink-200 animate-fade-scale shadow-sm">
                    Sem {filters.semester}
                    <button onClick={() => handleFilter('semester', '')}
                      className="text-pink-400 hover:text-pink-600 transition-colors hover:scale-110">
                      <X size={14} />
                    </button>
                  </span>
                )}
                {filters.isPremium && (
                  <span className="inline-flex items-center gap-2 text-sm font-bold
                    px-4 py-2 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 
                    text-amber-700 border border-amber-200 animate-fade-scale shadow-sm">
                    {filters.isPremium === 'true' ? '👑 Premium' : '🆓 Free'}
                    <button onClick={() => handleFilter('isPremium', '')}
                      className="text-amber-400 hover:text-amber-600 transition-colors hover:scale-110">
                      <X size={14} />
                    </button>
                  </span>
                )}
              </div>
            </ScrollReveal>
          )}

          {/* ── Grid ── */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => (
                <SkeletonCard key={i} index={i} />
              ))}
            </div>
          ) : resources.length === 0 ? (
            <ScrollReveal>
              <div className="text-center py-24 space-y-6">
                <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 
                  border border-violet-200 flex items-center justify-center shadow-xl shadow-violet-500/20">
                  <Package size={40} className="text-violet-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-display font-bold text-slate-800">
                    No resources found
                  </h3>
                  <p className="text-slate-500 max-w-md mx-auto">
                    Try adjusting your filters or search for different terms to find
                    what you're looking for.
                  </p>
                </div>
                {hasActiveFilters && (
                  <MagneticButton
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl
                      bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white
                      font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl 
                      hover:shadow-violet-500/40 transition-all duration-300"
                  >
                    <RefreshCw size={16} /> Clear All Filters
                  </MagneticButton>
                )}
              </div>
            </ScrollReveal>
          ) : (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                : 'grid-cols-1 max-w-4xl mx-auto'
            }`}>
              {resources.map((r, i) => (
                <ResourceCard
                  key={r._id}
                  r={r}
                  cart={cart}
                  addToCart={addToCart}
                  isPurchased={isPurchased(r)}
                  index={i}
                />
              ))}
            </div>
          )}

          {/* ── Pagination ── */}
          {pages > 1 && (
            <ScrollReveal>
              <div className="flex flex-col items-center gap-4 pt-8">
                <div className="flex items-center gap-2">
                  <MagneticButton
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl
                      bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-700
                      text-sm font-bold hover:border-violet-300 hover:text-violet-600 hover:shadow-lg
                      disabled:opacity-40 disabled:cursor-not-allowed
                      transition-all duration-300"
                  >
                    <ArrowLeft size={16} /> Previous
                  </MagneticButton>

                  <div className="flex gap-1.5">
                    {page > 3 && pages > 5 && (
                      <>
                        <button
                          onClick={() => setPage(1)}
                          className="w-11 h-11 rounded-xl text-sm font-bold
                            bg-white/80 border-2 border-slate-200 text-slate-600
                            hover:border-violet-300 hover:text-violet-600 hover:shadow-md transition-all duration-300"
                        >
                          1
                        </button>
                        {page > 4 && (
                          <span className="w-11 h-11 flex items-center justify-center text-slate-400">
                            •••
                          </span>
                        )}
                      </>
                    )}
                    {getPageRange().map(p => (
                      <MagneticButton
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-11 h-11 rounded-xl text-sm font-bold
                          transition-all duration-300 ${
                            p === page
                              ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-xl shadow-violet-500/30 scale-110'
                              : 'bg-white/80 border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600 hover:shadow-md'
                          }`}
                      >
                        {p}
                      </MagneticButton>
                    ))}
                    {page < pages - 2 && pages > 5 && (
                      <>
                        {page < pages - 3 && (
                          <span className="w-11 h-11 flex items-center justify-center text-slate-400">
                            •••
                          </span>
                        )}
                        <button
                          onClick={() => setPage(pages)}
                          className="w-11 h-11 rounded-xl text-sm font-bold
                            bg-white/80 border-2 border-slate-200 text-slate-600
                            hover:border-violet-300 hover:text-violet-600 hover:shadow-md transition-all duration-300"
                        >
                          {pages}
                        </button>
                      </>
                    )}
                  </div>

                  <MagneticButton
                    onClick={() => setPage(p => Math.min(pages, p + 1))}
                    disabled={page === pages}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl
                      bg-white/80 backdrop-blur-sm border-2 border-slate-200 text-slate-700
                      text-sm font-bold hover:border-violet-300 hover:text-violet-600 hover:shadow-lg
                      disabled:opacity-40 disabled:cursor-not-allowed
                      transition-all duration-300"
                  >
                    Next <ArrowRight size={16} />
                  </MagneticButton>
                </div>

                {/* Result count */}
                <p className="text-slate-400 text-sm font-medium">
                  Showing{' '}
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {(page - 1) * 12 + 1}–{Math.min(page * 12, total)}
                  </span>{' '}
                  of{' '}
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-pink-600">
                    {total.toLocaleString()}
                  </span>{' '}
                  resources
                </p>
              </div>
            </ScrollReveal>
          )}
        </div>
      </div>
    </>
  );
}