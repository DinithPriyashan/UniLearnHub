import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BookOpen, Download, Shield, ShoppingCart, FileText,
  SlidersHorizontal, Search, Star, Lock, CheckCircle, X,
  ArrowRight, ArrowLeft, Sparkles, Filter, Eye, TrendingUp,
  ChevronDown, Package, Zap, GraduationCap
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_TABS = [
  { value: '',             label: 'All',           icon: '📚', color: 'teal'    },
  { value: 'lecture_note', label: 'Lecture Notes', icon: '📝', color: 'emerald' },
  { value: 'past_paper',   label: 'Past Papers',   icon: '📄', color: 'amber'   },
  { value: 'slide',        label: 'Slides',        icon: '🖥️',  color: 'cyan'    },
];

const FACULTIES = [
  'Computing', 'Engineering', 'Science', 'Business', 'Medicine', 'Law', 'Arts & Humanities', 'Education',
];

const TYPE_STYLE = {
  lecture_note: { bg: 'bg-emerald-50',  text: 'text-emerald-600', border: 'border-emerald-200', gradient: 'from-emerald-500 to-green-600', label: 'Lecture Note' },
  past_paper:   { bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-200',   gradient: 'from-amber-500 to-orange-600',  label: 'Past Paper'   },
  slide:        { bg: 'bg-cyan-50',    text: 'text-cyan-600',    border: 'border-cyan-200',    gradient: 'from-cyan-500 to-teal-600',     label: 'Slide'        },
  other:        { bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-200',    gradient: 'from-rose-500 to-pink-600',     label: 'Other'        },
};

const TYPE_ICON = {
  lecture_note: '📝',
  past_paper:   '📄',
  slide:        '🖥️',
  other:        '📎',
};

const STRIP_COLORS = {
  lecture_note: 'from-emerald-400 to-green-500',
  past_paper:   'from-amber-400 to-orange-500',
  slide:        'from-cyan-400 to-teal-500',
  other:        'from-rose-400 to-pink-500',
};

// ─── Fade-in on scroll ───────────────────────────────────────────────────────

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
      className={`transition-all duration-600 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const TrustBar = ({ score }) => (
  <div className="h-1.5 rounded-full bg-gradient-to-r from-green-50 to-emerald-50 overflow-hidden">
    <div
      className="h-full rounded-full transition-all duration-700 ease-out"
      style={{
        width: `${score}%`,
        background:
          score >= 70
            ? 'linear-gradient(90deg, #10b981, #059669)'
            : score >= 40
            ? 'linear-gradient(90deg, #f59e0b, #d97706)'
            : 'linear-gradient(90deg, #f43f5e, #e11d48)',
      }}
    />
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
          className={`${
            i <= Math.round(rating)
              ? 'text-amber-400 fill-amber-400'
              : 'text-green-200'
          }`}
        />
      ))}
      <span className="text-green-600 text-xs font-medium ml-1">
        {rating.toFixed(1)}
      </span>
    </div>
  );
};

const ResourceCard = ({ r, cart, addToCart, isPurchased, index }) => {
  const ts = TYPE_STYLE[r.type] || TYPE_STYLE.other;
  const stripColor = STRIP_COLORS[r.type] || STRIP_COLORS.other;
  const alreadyInCart = cart.some(c => c._id === r._id);

  return (
    <FadeIn delay={index * 60}>
      <div className="group relative bg-white rounded-2xl border border-green-100
        flex flex-col overflow-hidden shadow-sm hover:shadow-xl
        hover:-translate-y-1 transition-all duration-300 h-full">

        {/* Gradient top strip */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${stripColor}`} />

        {/* Hover gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-br ${ts.gradient}
          opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500 pointer-events-none`} />

        <div className="p-5 flex flex-col flex-1 gap-3 relative">

          {/* Type + badges row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold
              px-2.5 py-1 rounded-lg ${ts.bg} ${ts.text} border ${ts.border}`}>
              {TYPE_ICON[r.type]} {ts.label}
            </span>
            {r.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium
                px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
                <CheckCircle size={10} /> Verified
              </span>
            )}
            {r.isPremium && (
              <span className="inline-flex items-center gap-1 text-xs font-medium
                px-2 py-1 rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
                <Lock size={10} /> Premium
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/resources/${r._id}`}
            className="font-display font-bold text-green-900 leading-snug text-[15px]
              group-hover:text-teal-700 transition-colors duration-200
              line-clamp-2 flex-1"
          >
            {r.title}
          </Link>

          {/* Module + Meta */}
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold
              text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-100">
              <GraduationCap size={11} />
              {r.module}
            </div>
            <div className="text-xs text-green-500 flex items-center gap-1.5">
              <span>{r.faculty}</span>
              <span className="w-1 h-1 rounded-full bg-green-300" />
              <span>Year {r.year}</span>
              <span className="w-1 h-1 rounded-full bg-green-300" />
              <span>Sem {r.semester}</span>
            </div>
          </div>

          {/* Tags */}
          {r.moduleTags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {r.moduleTags.slice(0, 3).map(t => (
                <span key={t} className="text-[10px] font-medium px-2 py-0.5 rounded-md
                  bg-green-50 text-green-500 border border-green-100">
                  #{t}
                </span>
              ))}
              {r.moduleTags.length > 3 && (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md
                  bg-green-50 text-green-400">
                  +{r.moduleTags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Stars */}
          {r.avgRating > 0 && <Stars rating={r.avgRating} />}

          {/* Trust + downloads */}
          <div className="mt-auto space-y-2 pt-2">
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-1.5 text-green-500">
                <Download size={11} />
                {r.downloads?.toLocaleString()} downloads
              </span>
              <span className={`font-bold text-sm ${
                r.trustScore >= 80 ? 'text-emerald-500' :
                r.trustScore >= 50 ? 'text-amber-500' : 'text-rose-500'
              }`}>
                {r.trustScore}
                <span className="text-[10px] font-normal text-green-400">/100</span>
              </span>
            </div>
            <TrustBar score={r.trustScore} />
          </div>

          {/* Action buttons */}
          <div className="pt-2">
            {r.isPremium ? (
              isPurchased ? (
                <a
                  href={r.fileUrl} target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl
                    bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs
                    font-semibold shadow-md shadow-emerald-500/20
                    hover:shadow-lg hover:shadow-emerald-500/30 transition-all duration-300"
                >
                  <Download size={13} /> Download (Purchased)
                </a>
              ) : (
                <div className="flex gap-2 items-center">
                  <span className="text-sm font-bold text-amber-600 bg-amber-50
                    px-3 py-2 rounded-xl border border-amber-200">
                    LKR {r.price}
                  </span>
                  <button
                    onClick={() => { addToCart(r); toast.success('Added to cart!'); }}
                    disabled={alreadyInCart}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5
                      rounded-xl text-xs font-semibold transition-all duration-300 ${
                        alreadyInCart
                          ? 'bg-green-50 text-green-400 border border-green-200 cursor-not-allowed'
                          : 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/20 hover:shadow-lg hover:shadow-teal-500/30'
                      }`}
                  >
                    <ShoppingCart size={13} />
                    {alreadyInCart ? 'In Cart' : 'Add to Cart'}
                  </button>
                </div>
              )
            ) : (
              <Link
                to={`/resources/${r._id}`}
                className="group/btn flex items-center justify-center gap-2 w-full py-2.5
                  rounded-xl bg-white border-2 border-green-200 text-green-700
                  text-xs font-semibold hover:border-teal-300 hover:bg-teal-50
                  transition-all duration-300"
              >
                <Eye size={13} />
                View & Download
                <ArrowRight size={12}
                  className="group-hover/btn:translate-x-0.5 transition-transform" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </FadeIn>
  );
};

// ─── Skeleton Card ────────────────────────────────────────────────────────────

const SkeletonCard = ({ index }) => (
  <div className="bg-white rounded-2xl border border-green-100 overflow-hidden shadow-sm"
    style={{ animationDelay: `${index * 100}ms` }}>
    <div className="h-1.5 w-full bg-gradient-to-r from-green-100 to-emerald-100 animate-pulse" />
    <div className="p-5 space-y-4">
      <div className="flex gap-2">
        <div className="h-6 w-24 bg-green-50 rounded-lg animate-pulse" />
        <div className="h-6 w-16 bg-green-50 rounded-lg animate-pulse" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full bg-green-50 rounded animate-pulse" />
        <div className="h-4 w-3/4 bg-green-50 rounded animate-pulse" />
      </div>
      <div className="h-6 w-28 bg-green-50 rounded-lg animate-pulse" />
      <div className="flex gap-1">
        <div className="h-5 w-14 bg-green-50 rounded animate-pulse" />
        <div className="h-5 w-14 bg-green-50 rounded animate-pulse" />
      </div>
      <div className="space-y-2 pt-2">
        <div className="flex justify-between">
          <div className="h-3 w-24 bg-green-50 rounded animate-pulse" />
          <div className="h-3 w-10 bg-green-50 rounded animate-pulse" />
        </div>
        <div className="h-1.5 w-full bg-green-50 rounded-full animate-pulse" />
      </div>
      <div className="h-10 w-full bg-green-50 rounded-xl animate-pulse mt-2" />
    </div>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ResourcesPage() {
  const { user, cart, addToCart } = useAuth();

  const [resources, setResources]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);
  const [total, setTotal]           = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [activeType, setActiveType]     = useState('');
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
  const handleFilter  = (key, val) => { setFilters(f => ({ ...f, [key]: val })); setPage(1); };

  const clearFilters = () => {
    setFilters({ faculty: '', year: '', semester: '', isPremium: '', sortBy: '-createdAt' });
    setFacultySearch('');
    setPage(1);
  };

  const hasActiveFilters = Object.entries(filters).some(([k, v]) => k !== 'sortBy' && v);

  const isPurchased = (r) =>
    user?.purchasedResources?.some(p => (p._id || p) === r._id);

  // Page range for pagination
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
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slideDown 0.3s ease-out; }

        @keyframes fadeScale {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1); }
        }
        .animate-fade-scale { animation: fadeScale 0.4s ease-out; }
      `}</style>

      <div className="min-h-screen">

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-green-50/80 to-white
          border-b border-green-100">
          {/* Decorative dots */}
          <div className="absolute inset-0 -z-10 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          {/* Decorative blobs */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-teal-200/20
            rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-emerald-200/20
            rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <FadeIn>
              <div className="flex flex-col sm:flex-row items-start sm:items-center
                justify-between gap-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                    bg-white/70 backdrop-blur border border-teal-200 text-teal-700
                    text-sm font-medium shadow-sm">
                    <Sparkles size={14} className="text-amber-500" />
                    Academic Resources
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-display font-extrabold
                    text-green-900 tracking-tight">
                    Resources
                  </h1>
                  <p className="text-green-600 text-base sm:text-lg max-w-lg">
                    Browse lecture notes, past papers &amp; slides — 
                    <span className="font-semibold text-teal-700"> {total.toLocaleString()} </span>
                    resources available
                  </p>
                </div>
                {user && (
                  <Link to="/upload"
                    className="group relative inline-flex items-center gap-2 px-7 py-3
                      rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600
                      text-white font-semibold shadow-lg shadow-teal-500/25
                      hover:shadow-xl hover:shadow-teal-500/30
                      hover:-translate-y-0.5 transition-all duration-300 shrink-0">
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r
                      from-transparent via-white/20 to-transparent
                      bg-[length:200%_100%] animate-[shimmer_3s_infinite]"
                      style={{
                        animation: 'shimmer 3s infinite',
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                        backgroundSize: '200% 100%',
                      }}
                    />
                    <BookOpen size={16} />
                    Upload Resource
                    <ArrowRight size={14}
                      className="group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}
              </div>
            </FadeIn>

            {/* ── Type Tabs ── */}
            <FadeIn delay={100}>
              <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1 mt-8
                scrollbar-thin scrollbar-thumb-green-200 scrollbar-track-transparent">
                {TYPE_TABS.map(tab => (
                  <button
                    key={tab.value}
                    onClick={() => handleTypeTab(tab.value)}
                    className={`group relative flex items-center gap-2.5 px-5 py-3
                      rounded-xl text-sm font-semibold whitespace-nowrap
                      transition-all duration-300 border-2 ${
                        activeType === tab.value
                          ? 'bg-white border-teal-400 text-green-900 shadow-md shadow-teal-500/10'
                          : 'bg-white/60 border-transparent text-green-600 hover:text-green-800 hover:bg-white hover:border-green-200 hover:shadow-sm'
                      }`}
                  >
                    {/* Active indicator line */}
                    {activeType === tab.value && (
                      <div className="absolute -bottom-[2px] left-4 right-4 h-0.5
                        bg-gradient-to-r from-teal-500 to-emerald-500 rounded-full" />
                    )}
                    <span className="text-base">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}

                <div className="ml-auto shrink-0">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm
                      font-semibold border-2 transition-all duration-300 ${
                        showFilters || hasActiveFilters
                          ? 'bg-teal-50 border-teal-400 text-teal-700 shadow-md shadow-teal-500/10'
                          : 'bg-white/60 border-transparent text-green-600 hover:text-green-800 hover:bg-white hover:border-green-200'
                      }`}
                  >
                    <Filter size={15} />
                    Filters
                    {hasActiveFilters && (
                      <span className="w-5 h-5 bg-gradient-to-br from-teal-500 to-emerald-600
                        text-white rounded-full text-[10px] flex items-center justify-center
                        font-bold shadow-sm">
                        {Object.values(filters).filter((v, i) => i < 4 && v).length}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

          {/* ── Filter Panel ── */}
          {showFilters && (
            <div className="bg-white rounded-2xl border border-green-100 p-6
              shadow-lg shadow-green-900/5 space-y-5 animate-slide-down">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center
                    justify-center">
                    <SlidersHorizontal size={15} className="text-teal-600" />
                  </div>
                  <h3 className="text-green-800 font-display font-bold text-sm">
                    Filter Resources
                  </h3>
                </div>
                {hasActiveFilters && (
                  <button onClick={clearFilters}
                    className="flex items-center gap-1.5 text-xs font-medium
                      text-rose-500 hover:text-rose-600 bg-rose-50 px-3 py-1.5
                      rounded-lg border border-rose-200 hover:border-rose-300
                      transition-all duration-200">
                    <X size={12} /> Clear all
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Faculty search */}
                <div className="sm:col-span-2">
                  <label className="block text-green-600 text-xs font-semibold mb-2">
                    Faculty
                  </label>
                  <div className="relative">
                    <Search size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-400" />
                    <input
                      className="w-full py-2.5 pl-10 pr-4 text-sm rounded-xl border-2
                        border-green-200 bg-green-50/30 text-green-800
                        placeholder-green-400 focus:border-teal-400 focus:bg-white
                        focus:outline-none focus:ring-4 focus:ring-teal-500/10
                        transition-all duration-200"
                      placeholder="Search faculty..."
                      value={facultySearch}
                      onChange={e => {
                        setFacultySearch(e.target.value);
                        handleFilter('faculty', e.target.value);
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {FACULTIES.map(f => (
                      <button
                        key={f}
                        onClick={() => { setFacultySearch(f); handleFilter('faculty', f); }}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg
                          border transition-all duration-200 ${
                            filters.faculty === f
                              ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white border-transparent shadow-sm'
                              : 'bg-white text-green-600 border-green-200 hover:border-teal-300 hover:bg-teal-50'
                          }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Year */}
                <div>
                  <label className="block text-green-600 text-xs font-semibold mb-2">
                    Year
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-2.5 px-4 text-sm rounded-xl border-2
                        border-green-200 bg-green-50/30 text-green-800
                        focus:border-teal-400 focus:bg-white focus:outline-none
                        focus:ring-4 focus:ring-teal-500/10 transition-all
                        duration-200 appearance-none cursor-pointer"
                      value={filters.year}
                      onChange={e => handleFilter('year', e.target.value)}
                    >
                      <option value="">All Years</option>
                      {[1, 2, 3, 4, 5].map(y => (
                        <option key={y} value={y}>Year {y}</option>
                      ))}
                    </select>
                    <ChevronDown size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2
                        text-green-400 pointer-events-none" />
                  </div>
                </div>

                {/* Semester */}
                <div>
                  <label className="block text-green-600 text-xs font-semibold mb-2">
                    Semester
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-2.5 px-4 text-sm rounded-xl border-2
                        border-green-200 bg-green-50/30 text-green-800
                        focus:border-teal-400 focus:bg-white focus:outline-none
                        focus:ring-4 focus:ring-teal-500/10 transition-all
                        duration-200 appearance-none cursor-pointer"
                      value={filters.semester}
                      onChange={e => handleFilter('semester', e.target.value)}
                    >
                      <option value="">All Semesters</option>
                      <option value="1">Semester 1</option>
                      <option value="2">Semester 2</option>
                    </select>
                    <ChevronDown size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2
                        text-green-400 pointer-events-none" />
                  </div>
                </div>

                {/* Access */}
                <div>
                  <label className="block text-green-600 text-xs font-semibold mb-2">
                    Access
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-2.5 px-4 text-sm rounded-xl border-2
                        border-green-200 bg-green-50/30 text-green-800
                        focus:border-teal-400 focus:bg-white focus:outline-none
                        focus:ring-4 focus:ring-teal-500/10 transition-all
                        duration-200 appearance-none cursor-pointer"
                      value={filters.isPremium}
                      onChange={e => handleFilter('isPremium', e.target.value)}
                    >
                      <option value="">All</option>
                      <option value="false">Free Only</option>
                      <option value="true">Premium Only</option>
                    </select>
                    <ChevronDown size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2
                        text-green-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Active Filter Pills ── */}
          {hasActiveFilters && (
            <FadeIn>
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-green-500 text-xs font-medium flex items-center gap-1.5">
                  <Filter size={12} />
                  Active:
                </span>
                {filters.faculty && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium
                    px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 border
                    border-teal-200 animate-fade-scale">
                    {filters.faculty}
                    <button
                      onClick={() => { setFacultySearch(''); handleFilter('faculty', ''); }}
                      className="text-teal-400 hover:text-teal-600 transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {filters.year && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium
                    px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border
                    border-emerald-200 animate-fade-scale">
                    Year {filters.year}
                    <button onClick={() => handleFilter('year', '')}
                      className="text-emerald-400 hover:text-emerald-600 transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {filters.semester && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium
                    px-3 py-1.5 rounded-lg bg-green-50 text-green-700 border
                    border-green-200 animate-fade-scale">
                    Sem {filters.semester}
                    <button onClick={() => handleFilter('semester', '')}
                      className="text-green-400 hover:text-green-600 transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {filters.isPremium && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium
                    px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border
                    border-amber-200 animate-fade-scale">
                    {filters.isPremium === 'true' ? '🔒 Premium' : '🆓 Free'}
                    <button onClick={() => handleFilter('isPremium', '')}
                      className="text-amber-400 hover:text-amber-600 transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                )}
              </div>
            </FadeIn>
          )}

          {/* ── Grid ── */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array(8).fill(0).map((_, i) => (
                <SkeletonCard key={i} index={i} />
              ))}
            </div>
          ) : resources.length === 0 ? (
            <FadeIn>
              <div className="text-center py-24 space-y-4">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-green-50 border
                  border-green-100 flex items-center justify-center">
                  <Package size={36} className="text-green-300" />
                </div>
                <h3 className="text-xl font-display font-bold text-green-800">
                  No resources found
                </h3>
                <p className="text-green-500 text-sm max-w-sm mx-auto">
                  Try adjusting your filters or search for different terms to find
                  what you're looking for.
                </p>
                {hasActiveFilters && (
                  <button onClick={clearFilters}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
                      bg-white border-2 border-green-200 text-green-700
                      font-semibold text-sm hover:border-teal-300 hover:bg-teal-50
                      transition-all duration-300 mt-2">
                    <X size={14} /> Clear Filters
                  </button>
                )}
              </div>
            </FadeIn>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
            <FadeIn>
              <div className="flex justify-center items-center gap-2 pt-6">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl
                    bg-white border-2 border-green-200 text-green-700
                    text-sm font-semibold hover:border-teal-300 hover:bg-teal-50
                    disabled:opacity-40 disabled:cursor-not-allowed
                    transition-all duration-300"
                >
                  <ArrowLeft size={14} /> Prev
                </button>

                <div className="flex gap-1.5">
                  {page > 3 && pages > 5 && (
                    <>
                      <button
                        onClick={() => setPage(1)}
                        className="w-10 h-10 rounded-xl text-sm font-semibold
                          bg-white border-2 border-green-200 text-green-600
                          hover:border-teal-300 hover:bg-teal-50 transition-all duration-200"
                      >
                        1
                      </button>
                      {page > 4 && (
                        <span className="w-10 h-10 flex items-center justify-center
                          text-green-400 text-sm">
                          ···
                        </span>
                      )}
                    </>
                  )}
                  {getPageRange().map(p => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-10 h-10 rounded-xl text-sm font-bold
                        transition-all duration-300 ${
                          p === page
                            ? 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/25 scale-105'
                            : 'bg-white border-2 border-green-200 text-green-600 hover:border-teal-300 hover:bg-teal-50'
                        }`}
                    >
                      {p}
                    </button>
                  ))}
                  {page < pages - 2 && pages > 5 && (
                    <>
                      {page < pages - 3 && (
                        <span className="w-10 h-10 flex items-center justify-center
                          text-green-400 text-sm">
                          ···
                        </span>
                      )}
                      <button
                        onClick={() => setPage(pages)}
                        className="w-10 h-10 rounded-xl text-sm font-semibold
                          bg-white border-2 border-green-200 text-green-600
                          hover:border-teal-300 hover:bg-teal-50 transition-all duration-200"
                      >
                        {pages}
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setPage(p => Math.min(pages, p + 1))}
                  disabled={page === pages}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl
                    bg-white border-2 border-green-200 text-green-700
                    text-sm font-semibold hover:border-teal-300 hover:bg-teal-50
                    disabled:opacity-40 disabled:cursor-not-allowed
                    transition-all duration-300"
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </FadeIn>
          )}

          {/* ── Result count ── */}
          {!loading && resources.length > 0 && (
            <FadeIn>
              <p className="text-center text-green-400 text-xs font-medium pt-2">
                Showing{' '}
                <span className="text-green-600 font-semibold">
                  {(page - 1) * 12 + 1}–{Math.min(page * 12, total)}
                </span>{' '}
                of{' '}
                <span className="text-green-600 font-semibold">
                  {total.toLocaleString()}
                </span>{' '}
                resources
              </p>
            </FadeIn>
          )}
        </div>
      </div>
    </>
  );
}