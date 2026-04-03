import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  MessageSquare, ThumbsUp, Eye, Award, Filter, Search,
  ArrowRight, ArrowLeft, Sparkles, ChevronRight, X,
  HelpCircle, CheckCircle, Clock, TrendingUp, Users,
  BookOpen, Zap, GraduationCap
} from 'lucide-react';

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

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonQuestion({ index }) {
  return (
    <div
      className="bg-white rounded-2xl border border-green-100 p-6 space-y-4 animate-pulse"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div className="h-5 w-3/4 bg-green-50 rounded-lg" />
          <div className="h-4 w-full bg-green-50 rounded-lg" />
          <div className="h-4 w-1/2 bg-green-50 rounded-lg" />
        </div>
        <div className="h-7 w-24 bg-green-50 rounded-lg shrink-0" />
      </div>
      <div className="flex gap-4">
        <div className="h-6 w-20 bg-green-50 rounded-lg" />
        <div className="h-4 w-14 bg-green-50 rounded" />
        <div className="h-4 w-14 bg-green-50 rounded" />
        <div className="h-4 w-14 bg-green-50 rounded" />
      </div>
    </div>
  );
}

// ─── Question Card ────────────────────────────────────────────────────────────

function QuestionCard({ q, index }) {
  const hasAnswer = q.answers?.some(a => a.isBestAnswer);
  const answerCount = q.answers?.length || 0;
  const upvoteCount = q.upvotes?.length || 0;

  return (
    <FadeIn delay={index * 60}>
      <Link
        to={`/questions/${q._id}`}
        className="group block bg-white rounded-2xl border border-green-100
          shadow-sm hover:shadow-xl hover:-translate-y-1
          transition-all duration-300 overflow-hidden"
      >
        {/* Left accent */}
        <div className="flex">
          <div className={`w-1.5 shrink-0 ${
            hasAnswer
              ? 'bg-gradient-to-b from-emerald-400 to-green-500'
              : answerCount > 0
              ? 'bg-gradient-to-b from-amber-400 to-orange-500'
              : 'bg-gradient-to-b from-teal-400 to-cyan-500'
          }`} />

          <div className="flex-1 p-6">
            <div className="flex items-start justify-between gap-4">
              {/* Left: Content */}
              <div className="flex-1 space-y-3">
                <div className="flex items-start gap-3">
                  {/* Vote count circle */}
                  <div className={`hidden sm:flex flex-col items-center gap-1
                    w-14 shrink-0 py-2 px-1 rounded-xl border text-center ${
                      upvoteCount > 0
                        ? 'bg-teal-50 border-teal-200'
                        : 'bg-green-50/50 border-green-100'
                    }`}>
                    <ThumbsUp size={14} className={
                      upvoteCount > 0 ? 'text-teal-600' : 'text-green-400'
                    } />
                    <span className={`text-sm font-bold ${
                      upvoteCount > 0 ? 'text-teal-700' : 'text-green-500'
                    }`}>
                      {upvoteCount}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2">
                    {/* Title */}
                    <h3 className="font-display font-bold text-green-900 leading-snug
                      text-[15px] group-hover:text-teal-700 transition-colors duration-200">
                      {q.title}
                    </h3>

                    {/* Content preview */}
                    <p className="text-green-600 text-sm leading-relaxed line-clamp-2">
                      {q.content}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Status badge */}
              <div className="shrink-0 mt-1">
                {hasAnswer ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold
                    px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700
                    border border-emerald-200 shadow-sm">
                    <CheckCircle size={12} className="fill-emerald-200" />
                    Answered
                  </span>
                ) : answerCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold
                    px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700
                    border border-amber-200 shadow-sm">
                    <Clock size={12} />
                    {answerCount} {answerCount === 1 ? 'Answer' : 'Answers'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium
                    px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600
                    border border-rose-200">
                    <HelpCircle size={12} />
                    Unanswered
                  </span>
                )}
              </div>
            </div>

            {/* Bottom meta row */}
            <div className="flex items-center gap-3 mt-4 flex-wrap">
              {/* Module badge */}
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold
                px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700
                border border-teal-100">
                <GraduationCap size={11} />
                {q.module}
              </span>

              {/* Faculty */}
              {q.faculty && (
                <span className="text-xs text-green-500 font-medium">
                  {q.faculty}
                </span>
              )}

              {/* Separator */}
              <span className="w-1 h-1 rounded-full bg-green-300 hidden sm:block" />

              {/* Stats */}
              <div className="flex items-center gap-3">
                <span className="sm:hidden flex items-center gap-1 text-xs text-green-500">
                  <ThumbsUp size={11} /> {upvoteCount}
                </span>
                <span className="flex items-center gap-1 text-xs text-green-500">
                  <MessageSquare size={11} />
                  {answerCount} {answerCount === 1 ? 'answer' : 'answers'}
                </span>
                <span className="flex items-center gap-1 text-xs text-green-500">
                  <Eye size={11} /> {q.views || 0}
                </span>
              </div>

              {/* Author */}
              <div className="ml-auto flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-teal-400
                  to-emerald-500 flex items-center justify-center text-[10px]
                  font-bold text-white shadow-sm">
                  {q.author?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <span className="text-xs text-green-500 font-medium">
                  {q.author?.name?.split(' ')[0] || 'Anonymous'}
                </span>
              </div>
            </div>

            {/* Tags */}
            {q.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {q.tags.slice(0, 4).map(tag => (
                  <span key={tag} className="text-[10px] font-medium px-2 py-0.5
                    rounded-md bg-green-50 text-green-500 border border-green-100">
                    #{tag}
                  </span>
                ))}
                {q.tags.length > 4 && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md
                    bg-green-50 text-green-400">
                    +{q.tags.length - 4}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </FadeIn>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filters, setFilters]     = useState({ module: '', faculty: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [total, setTotal]         = useState(0);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
      };
      const res = await axios.get('/api/questions', { params });
      setQuestions(res.data.questions);
      setPages(res.data.pages);
      setTotal(res.data.total || res.data.questions?.length || 0);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  const hasActiveFilters = Object.values(filters).some(v => v);

  const clearFilters = () => {
    setFilters({ module: '', faculty: '' });
    setPage(1);
  };

  // Page range for smart pagination
  const getPageRange = () => {
    const range = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(pages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) range.push(i);
    return range;
  };

  // Stats
  const answeredCount = questions.filter(q => q.answers?.some(a => a.isBestAnswer)).length;
  const totalAnswers = questions.reduce((s, q) => s + (q.answers?.length || 0), 0);

  return (
    <>
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slideDown 0.3s ease-out; }
      `}</style>

      <div className="min-h-screen">

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-green-50/80 to-white
          border-b border-green-100">
          {/* Decorative elements */}
          <div className="absolute inset-0 -z-10 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-teal-200/20
            rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-emerald-200/20
            rounded-full blur-3xl pointer-events-none" />

          {/* Floating cards */}
          <div className="absolute top-8 right-[8%] hidden lg:block"
            style={{ animation: 'float 6s ease-in-out infinite' }}>
            <div className="bg-white/70 backdrop-blur rounded-xl shadow-lg shadow-green-900/5
              border border-green-100 px-4 py-2 flex items-center gap-2">
              <Award size={16} className="text-emerald-500" />
              <span className="text-xs font-medium text-green-700">Earn Points</span>
            </div>
          </div>
          <div className="absolute bottom-10 right-[14%] hidden lg:block"
            style={{ animation: 'float 7s ease-in-out 1s infinite' }}>
            <div className="bg-white/70 backdrop-blur rounded-xl shadow-lg shadow-green-900/5
              border border-green-100 px-4 py-2 flex items-center gap-2">
              <Zap size={16} className="text-amber-500" />
              <span className="text-xs font-medium text-green-700">Quick Answers</span>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <FadeIn>
              <div className="flex flex-col sm:flex-row items-start sm:items-center
                justify-between gap-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full
                    bg-white/70 backdrop-blur border border-teal-200 text-teal-700
                    text-sm font-medium shadow-sm">
                    <Sparkles size={14} className="text-amber-500" />
                    Community Knowledge
                  </div>
                  <h1 className="text-4xl sm:text-5xl font-display font-extrabold
                    text-green-900 tracking-tight">
                    Q&amp;A Forum
                  </h1>
                  <p className="text-green-600 text-base sm:text-lg max-w-lg">
                    Ask and answer module-related questions.
                    Help others and earn contribution points.
                  </p>
                </div>

                <Link
                  to="/ask"
                  className="group relative inline-flex items-center gap-2 px-7 py-3.5
                    rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600
                    text-white font-semibold shadow-lg shadow-teal-500/25
                    hover:shadow-xl hover:shadow-teal-500/30
                    hover:-translate-y-0.5 transition-all duration-300 shrink-0"
                >
                  <div className="absolute inset-0 rounded-xl overflow-hidden">
                    <div className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 3s infinite',
                      }}
                    />
                  </div>
                  <MessageSquare size={16} />
                  Ask Question
                  <ArrowRight size={14}
                    className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </FadeIn>

            {/* Quick stats */}
            {!loading && questions.length > 0 && (
              <FadeIn delay={100}>
                <div className="flex gap-4 mt-8 overflow-x-auto pb-1">
                  {[
                    { icon: HelpCircle, label: 'Questions', value: total, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-100' },
                    { icon: MessageSquare, label: 'Answers', value: totalAnswers, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
                    { icon: CheckCircle, label: 'Resolved', value: answeredCount, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
                  ].map(stat => (
                    <div key={stat.label}
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl
                        bg-white/70 backdrop-blur border ${stat.border} shadow-sm
                        shrink-0`}>
                      <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center
                        justify-center`}>
                        <stat.icon size={15} className={stat.color} />
                      </div>
                      <div>
                        <div className="text-lg font-display font-extrabold text-green-900">
                          {stat.value}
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

        {/* ── Main Content ── */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">

          {/* ── Filter Bar ── */}
          <FadeIn>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm
                  font-semibold border-2 transition-all duration-300 ${
                    showFilters || hasActiveFilters
                      ? 'bg-teal-50 border-teal-400 text-teal-700 shadow-sm'
                      : 'bg-white border-green-200 text-green-600 hover:border-green-300 hover:bg-green-50'
                  }`}
              >
                <Filter size={15} />
                Filters
                {hasActiveFilters && (
                  <span className="w-5 h-5 bg-gradient-to-br from-teal-500 to-emerald-600
                    text-white rounded-full text-[10px] flex items-center justify-center
                    font-bold shadow-sm">
                    {Object.values(filters).filter(v => v).length}
                  </span>
                )}
              </button>

              {/* Active filter pills */}
              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap">
                  {filters.module && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium
                      px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 border
                      border-teal-200">
                      Module: {filters.module}
                      <button
                        onClick={() => { setFilters(f => ({ ...f, module: '' })); setPage(1); }}
                        className="text-teal-400 hover:text-teal-600 transition-colors">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {filters.faculty && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium
                      px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border
                      border-emerald-200">
                      Faculty: {filters.faculty}
                      <button
                        onClick={() => { setFilters(f => ({ ...f, faculty: '' })); setPage(1); }}
                        className="text-emerald-400 hover:text-emerald-600 transition-colors">
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  <button
                    onClick={clearFilters}
                    className="text-xs text-rose-500 hover:text-rose-600 font-medium
                      transition-colors">
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </FadeIn>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-white rounded-2xl border border-green-100 p-6
              shadow-lg shadow-green-900/5 animate-slide-down">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center
                  justify-center">
                  <Filter size={14} className="text-teal-600" />
                </div>
                <h3 className="text-green-800 font-display font-bold text-sm">
                  Filter Questions
                </h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-green-600 text-xs font-semibold mb-2">
                    Module Code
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
                      placeholder="e.g. CS3012"
                      value={filters.module}
                      onChange={e => {
                        setFilters(f => ({ ...f, module: e.target.value }));
                        setPage(1);
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-green-600 text-xs font-semibold mb-2">
                    Faculty
                  </label>
                  <div className="relative">
                    <BookOpen size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-green-400" />
                    <input
                      className="w-full py-2.5 pl-10 pr-4 text-sm rounded-xl border-2
                        border-green-200 bg-green-50/30 text-green-800
                        placeholder-green-400 focus:border-teal-400 focus:bg-white
                        focus:outline-none focus:ring-4 focus:ring-teal-500/10
                        transition-all duration-200"
                      placeholder="e.g. Computing"
                      value={filters.faculty}
                      onChange={e => {
                        setFilters(f => ({ ...f, faculty: e.target.value }));
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Questions List ── */}
          {loading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <SkeletonQuestion key={i} index={i} />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <FadeIn>
              <div className="text-center py-20 space-y-4">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-green-50 border
                  border-green-100 flex items-center justify-center">
                  <MessageSquare size={36} className="text-green-300" />
                </div>
                <h3 className="text-xl font-display font-bold text-green-800">
                  No questions yet
                </h3>
                <p className="text-green-500 text-sm max-w-sm mx-auto">
                  Be the first to ask a question! Your peers are ready to help.
                </p>
                <Link
                  to="/ask"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
                    bg-gradient-to-r from-teal-600 to-emerald-600 text-white
                    font-semibold text-sm shadow-md shadow-teal-500/20
                    hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 mt-2"
                >
                  <MessageSquare size={14} /> Ask a Question
                </Link>
              </div>
            </FadeIn>
          ) : (
            <div className="space-y-4">
              {questions.map((q, i) => (
                <QuestionCard key={q._id} q={q} index={i} />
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
                          hover:border-teal-300 hover:bg-teal-50
                          transition-all duration-200"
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
                          hover:border-teal-300 hover:bg-teal-50
                          transition-all duration-200"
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

          {/* Result count */}
          {!loading && questions.length > 0 && (
            <FadeIn>
              <p className="text-center text-green-400 text-xs font-medium pt-2">
                Showing{' '}
                <span className="text-green-600 font-semibold">
                  {(page - 1) * 10 + 1}–{Math.min(page * 10, total)}
                </span>{' '}
                of{' '}
                <span className="text-green-600 font-semibold">
                  {total}
                </span>{' '}
                questions
              </p>
            </FadeIn>
          )}

          {/* ── Bottom CTA ── */}
          {!loading && questions.length > 0 && (
            <FadeIn delay={200}>
              <div className="relative rounded-2xl overflow-hidden mt-8">
                <div className="absolute inset-0 bg-gradient-to-br from-teal-600
                  via-emerald-600 to-green-700" />
                <div className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                />

                <div className="relative z-10 px-8 py-10 sm:py-12 text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                    bg-white/15 backdrop-blur text-white/90 text-sm font-medium">
                    <HelpCircle size={14} />
                    Have a question?
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-display font-extrabold
                    text-white">
                    Can't find what you're looking for?
                  </h3>
                  <p className="text-teal-100 max-w-md mx-auto">
                    Ask your own question and get answers from fellow students.
                    Earn points for every helpful contribution.
                  </p>
                  <Link
                    to="/ask"
                    className="group inline-flex items-center gap-2 px-8 py-3
                      rounded-xl bg-white text-teal-700 font-bold shadow-lg
                      shadow-black/10 hover:shadow-xl hover:-translate-y-0.5
                      transition-all duration-300 mt-2"
                  >
                    Ask a Question
                    <ArrowRight size={16}
                      className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          )}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </>
  );
}