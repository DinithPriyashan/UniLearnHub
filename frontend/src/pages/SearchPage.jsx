import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Search, BookOpen, MessageSquare, Sparkles, Filter, ArrowRight, Clock, TrendingUp, Star,
  FileText, Zap, X, Target, Lightbulb, Flame
} from 'lucide-react';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState({ resources: [], questions: [] });
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState('all');
  const [searched, setSearched] = useState(false);
  const [focusedInput, setFocusedInput] = useState(false);
  const inputRef = useRef(null);

  const popularSearches = ['Past Papers 2024', 'Data Structures', 'Machine Learning', 'Calculus Notes', 'Database Design'];
  const recentSearches = ['Operating Systems', 'Linear Algebra', 'Web Development'];

  const doSearch = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await axios.get('/api/search', { params: { q, type: type !== 'all' ? type : undefined } });
      setResults(res.data);
    } catch {
      setResults({ resources: [], questions: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) { setQuery(q); doSearch(q); }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
    doSearch();
  };

  const handleQuickSearch = (term) => {
    setQuery(term);
    setSearchParams({ q: term });
    doSearch(term);
  };

  const total = results.resources.length + results.questions.length;

  return (
    <div className="min-h-[85vh] bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* Hero Search Section */}
      <div className={`relative transition-all duration-700 ease-out ${searched ? 'py-10' : 'py-16 sm:py-24'}`}>
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-bl from-violet-200/40 to-fuchsia-100/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-gradient-to-tr from-pink-200/30 to-rose-100/20 rounded-full blur-3xl" />
          {!searched && (
            <>
              <div className="absolute top-20 left-[15%] w-2 h-2 bg-violet-400/50 rounded-full animate-pulse" />
              <div className="absolute top-32 right-[20%] w-1.5 h-1.5 bg-fuchsia-400/40 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
              <div className="absolute bottom-20 left-[30%] w-2.5 h-2.5 bg-pink-400/30 rounded-full animate-pulse" style={{ animationDelay: '700ms' }} />
            </>
          )}
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 -z-10" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.06) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }} />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative">
          {/* Header */}
          <div className={`text-center transition-all duration-500 ${searched ? 'mb-8' : 'mb-12'}`}>
            <div className={`transition-all duration-500 ${searched ? 'scale-95' : 'scale-100'}`}>
              {!searched && (
                <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full 
                  bg-white/80 backdrop-blur-sm border border-violet-200/60 shadow-lg shadow-violet-500/10 mb-5">
                  <Sparkles size={16} className="text-amber-500 animate-pulse" />
                  <span className="text-sm font-semibold text-violet-700">AI-Powered Search</span>
                  <span className="flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-violet-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                  </span>
                </div>
              )}

              <h1 className={`font-display font-black text-slate-900 transition-all duration-500 leading-[1.1] ${
                searched ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-6xl lg:text-7xl'
              }`}>
                {searched ? (
                  <span className="flex items-center justify-center gap-3">
                    <Search size={28} className="text-violet-500" />
                    <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                      Search Results
                    </span>
                  </span>
                ) : (
                  <>
                    Find{' '}
                    <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                      Anything
                    </span>
                    <br />You Need
                  </>
                )}
              </h1>

              {!searched && (
                <p className="text-slate-500 mt-5 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
                  Search across resources, notes, past papers, and community questions — 
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {' '}all in one place
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="relative">
            <div className={`bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl transition-all duration-300 border-2 ${
              focusedInput
                ? 'border-violet-400 shadow-violet-500/20'
                : 'border-slate-200/60 shadow-violet-500/10'
            }`}>
              <div className="flex items-center gap-3 p-3 sm:p-4">
                <div className="relative flex-1">
                  <Search size={22} className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
                    focusedInput ? 'text-violet-500' : 'text-slate-400'
                  }`} />
                  <input
                    ref={inputRef}
                    className="w-full pl-12 pr-4 py-4 text-slate-800 placeholder-slate-400 bg-transparent outline-none text-lg font-medium"
                    placeholder="Search notes, past papers, questions..."
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onFocus={() => setFocusedInput(true)}
                    onBlur={() => setFocusedInput(false)}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all duration-200"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                {/* Filter Dropdown - Desktop */}
                <div className="hidden sm:block">
                  <div className="relative">
                    <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 pointer-events-none" />
                    <select
                      className="appearance-none pl-11 pr-10 py-3.5 bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 rounded-2xl outline-none cursor-pointer hover:from-violet-100 hover:to-fuchsia-100 transition-all text-sm font-bold border border-violet-200/60 shadow-sm"
                      value={type}
                      onChange={e => setType(e.target.value)}
                    >
                      <option value="all">All Types</option>
                      <option value="resource">Resources</option>
                      <option value="question">Questions</option>
                    </select>
                  </div>
                </div>

                {/* Search Button */}
                <button
                  type="submit"
                  className="flex items-center gap-2.5 px-8 py-4 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white rounded-2xl font-bold shadow-xl shadow-violet-500/30 hover:shadow-2xl hover:shadow-violet-500/40 transition-all duration-300 active:scale-95"
                >
                  <Search size={20} />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>

              {/* Mobile filter */}
              <div className="sm:hidden px-4 pb-4">
                <select
                  className="w-full appearance-none px-4 py-3 bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 rounded-2xl outline-none cursor-pointer text-sm font-bold border border-violet-200/60"
                  value={type}
                  onChange={e => setType(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="resource">Resources</option>
                  <option value="question">Questions</option>
                </select>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-violet-100 border-t-violet-500 animate-spin" />
              <Search size={24} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-violet-500" />
            </div>
            <p className="text-slate-500 font-semibold text-lg animate-pulse">Searching across all content...</p>
          </div>
        )}

        {/* Results */}
        {!loading && searched && (
          <div className="space-y-10">
            {/* Results Summary */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <p className="text-slate-500 text-lg">
                Found <span className="font-black text-slate-800 text-xl">{total}</span> results for{' '}
                "<span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">{query}</span>"
              </p>
              {total > 0 && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 border border-violet-200/60 text-xs text-violet-600 font-semibold">
                  <Zap size={12} className="text-violet-500" />
                  Sorted by relevance
                </div>
              )}
            </div>

            {/* Resources Results */}
            {results.resources.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg shadow-violet-500/30">
                    <BookOpen size={20} className="text-white" />
                  </div>
                  <h2 className="font-display font-bold text-slate-800 text-2xl">Resources</h2>
                  <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 text-sm font-bold border border-violet-200/60 shadow-sm">
                    {results.resources.length}
                  </span>
                </div>

                <div className="grid gap-4">
                  {results.resources.map((r, i) => (
                    <Link
                      key={r._id}
                      to={`/resources/${r._id}`}
                      className="group relative bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 p-6 hover:border-violet-300 hover:shadow-2xl hover:shadow-violet-500/10 transition-all duration-500 block"
                    >
                      <div className="relative flex items-start justify-between gap-5">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-start gap-4">
                            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 shrink-0 shadow-sm">
                              <FileText size={20} className="text-violet-600" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-slate-800 text-lg leading-snug group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600 transition-all duration-300">
                                {r.title}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2.5 mt-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-violet-50 text-violet-700 text-xs font-bold border border-violet-200/60">
                                  {r.module}
                                </span>
                                <span className="text-slate-300 text-xs">•</span>
                                <span className="text-slate-400 text-sm font-medium">{r.faculty}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-3 shrink-0">
                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            {r.isPremium && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 text-amber-700 text-xs font-bold shadow-sm">
                                <Star size={12} className="fill-amber-400 text-amber-400" />
                                Premium
                              </span>
                            )}
                            <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 text-pink-700 text-xs font-bold border border-pink-200/60 capitalize shadow-sm">
                              {r.type?.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200/60">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 transition-all duration-700"
                                style={{ width: `${r.trustScore || 0}%` }}
                              />
                            </div>
                            <span className="text-sm font-black text-violet-600">{r.trustScore}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Hover arrow */}
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-3 transition-all duration-300">
                        <ArrowRight size={20} className="text-violet-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Questions Results */}
            {results.questions.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-600 shadow-lg shadow-fuchsia-500/30">
                    <MessageSquare size={20} className="text-white" />
                  </div>
                  <h2 className="font-display font-bold text-slate-800 text-2xl">Questions</h2>
                  <span className="px-3 py-1 rounded-xl bg-gradient-to-r from-fuchsia-50 to-pink-50 text-fuchsia-700 text-sm font-bold border border-fuchsia-200/60 shadow-sm">
                    {results.questions.length}
                  </span>
                </div>

                <div className="grid gap-4">
                  {results.questions.map((q, i) => (
                    <Link
                      key={q._id}
                      to={`/questions/${q._id}`}
                      className="group relative bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 p-6 hover:border-fuchsia-300 hover:shadow-2xl hover:shadow-fuchsia-500/10 transition-all duration-500 block"
                    >
                      <div className="relative space-y-3">
                        <div className="flex items-start gap-4">
                          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-100 to-pink-100 shrink-0 shadow-sm">
                            <MessageSquare size={20} className="text-fuchsia-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-slate-800 text-lg leading-snug group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-fuchsia-600 group-hover:to-pink-600 transition-all duration-300">
                              {q.title}
                            </h3>
                            <p className="text-slate-500 text-sm line-clamp-2 mt-2 leading-relaxed">{q.content}</p>
                            <div className="flex items-center gap-3 mt-3">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-fuchsia-50 text-fuchsia-700 text-xs font-bold border border-fuchsia-200/60">
                                {q.module}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                                <MessageSquare size={12} className="text-fuchsia-400" />
                                {q.answers?.length || 0} answers
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-3 transition-all duration-300">
                        <ArrowRight size={20} className="text-fuchsia-400" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {total === 0 && (
              <div className="text-center py-20 space-y-6">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 mb-3 shadow-xl shadow-violet-500/20">
                  <Search size={40} className="text-violet-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-display font-bold text-slate-800">No results found</h3>
                  <p className="text-slate-500">
                    We couldn't find anything matching "<span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">{query}</span>"
                  </p>
                </div>
                <div className="pt-6 space-y-4">
                  <p className="text-sm text-slate-400 font-medium">Try one of these popular searches:</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {popularSearches.map(term => (
                      <button
                        key={term}
                        onClick={() => handleQuickSearch(term)}
                        className="px-5 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-600 text-sm font-semibold hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 transition-all duration-300 shadow-sm hover:shadow-lg"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State - Before Search */}
        {!loading && !searched && (
          <div className="space-y-12 pt-6">
            {/* Trending Searches */}
            <div className="space-y-5">
              <div className="flex items-center gap-3 text-slate-700">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                  <TrendingUp size={18} className="text-white" />
                </div>
                <h3 className="font-bold text-lg uppercase tracking-wide">Trending Searches</h3>
              </div>
              <div className="flex flex-wrap gap-3">
                {popularSearches.map(term => (
                  <button
                    key={term}
                    onClick={() => handleQuickSearch(term)}
                    className="group flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-white border-2 border-slate-200 text-slate-600 text-sm font-semibold hover:border-violet-300 hover:bg-gradient-to-r hover:from-violet-50 hover:to-fuchsia-50 hover:text-violet-700 hover:shadow-xl hover:shadow-violet-500/10 transition-all duration-300"
                  >
                    <Flame size={14} className="text-slate-400 group-hover:text-violet-500 transition-colors" />
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Searches */}
            <div className="space-y-5">
              <div className="flex items-center gap-3 text-slate-700">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                  <Clock size={18} className="text-white" />
                </div>
                <h3 className="font-bold text-lg uppercase tracking-wide">Recent Searches</h3>
              </div>
              <div className="flex flex-wrap gap-3">
                {recentSearches.map(term => (
                  <button
                    key={term}
                    onClick={() => handleQuickSearch(term)}
                    className="group flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200/60 text-slate-600 text-sm font-medium hover:from-fuchsia-50 hover:to-pink-50 hover:border-fuchsia-200 hover:text-fuchsia-700 transition-all duration-300 shadow-sm hover:shadow-lg"
                  >
                    <Clock size={14} className="text-slate-400 group-hover:text-fuchsia-500 transition-colors" />
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Tips */}
            <div className="bg-gradient-to-br from-violet-50 via-fuchsia-50 to-pink-50 rounded-3xl border border-violet-200/60 p-8 sm:p-10 shadow-xl shadow-violet-500/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                  <Sparkles size={20} className="text-white" />
                </div>
                <h3 className="font-display font-bold text-slate-800 text-xl">Search Tips</h3>
              </div>
              <div className="grid sm:grid-cols-3 gap-5">
                {[
                  { title: 'Be Specific', desc: 'Use module codes like "CS101" for precise results', icon: Target, gradient: 'from-violet-500 to-purple-600' },
                  { title: 'Use Filters', desc: 'Filter by resources or questions to narrow results', icon: Filter, gradient: 'from-fuchsia-500 to-pink-600' },
                  { title: 'Keywords', desc: 'Try "past paper 2024" or "lecture notes week 5"', icon: Lightbulb, gradient: 'from-pink-500 to-rose-600' },
                ].map(tip => (
                  <div key={tip.title} className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tip.gradient} flex items-center justify-center mb-4 shadow-md`}>
                      <tip.icon size={20} className="text-white" />
                    </div>
                    <h4 className="font-bold text-slate-800 mb-2">{tip.title}</h4>
                    <p className="text-slate-500 text-sm leading-relaxed">{tip.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}