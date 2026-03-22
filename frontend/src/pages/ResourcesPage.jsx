import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BookOpen, Download, Shield, ShoppingCart, FileText,
  SlidersHorizontal, Search, Star, Lock, CheckCircle, X
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_TABS = [
  { value: '',             label: 'All',           icon: '📚' },
  { value: 'lecture_note', label: 'Lecture Notes', icon: '📝' },
  { value: 'past_paper',   label: 'Past Papers',   icon: '📄' },
  { value: 'slide',        label: 'Slides',        icon: '🖥️'  },
];

const FACULTIES = [
  'Computing', 'Engineering', 'Science', 'Business', 'Medicine', 'Law', 'Arts & Humanities', 'Education',
];

const TYPE_STYLE = {
  lecture_note: { bg: 'bg-green-100/70',        text: 'text-green-700',   label: 'Lecture Note' },
  past_paper:   { bg: 'bg-amber-500/10',       text: 'text-amber-400', label: 'Past Paper'   },
  slide:        { bg: 'bg-emerald-500/10',     text: 'text-emerald-400', label: 'Slide'      },
  other:        { bg: 'bg-rose-500/10',        text: 'text-rose-400',  label: 'Other'        },
};

const TYPE_ICON = {
  lecture_note: '📝',
  past_paper:   '📄',
  slide:        '🖥️',
  other:        '📎',
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const TrustBar = ({ score }) => (
  <div className="h-1 rounded-full bg-green-100 overflow-hidden">
    <div
      className="h-full rounded-full transition-all duration-500"
      style={{
        width: `${score}%`,
        background: score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e',
      }}
    />
  </div>
);

const Stars = ({ rating }) => {
  if (!rating) return null;
  return (
    <span className="flex items-center gap-0.5 text-amber-400 text-xs">
      {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
      <span className="text-green-500 ml-1">{rating.toFixed(1)}</span>
    </span>
  );
};

const ResourceCard = ({ r, cart, addToCart, isPurchased }) => {
  const ts = TYPE_STYLE[r.type] || TYPE_STYLE.other;
  const alreadyInCart = cart.some(c => c._id === r._id);

  return (
    <div className="card card-hover flex flex-col overflow-hidden group">
      {/* Coloured top strip */}
      <div className={`h-1 w-full ${r.type === 'past_paper' ? 'bg-amber-500' : r.type === 'slide' ? 'bg-emerald-500' : 'bg-teal-600'}`} />

      <div className="p-5 flex flex-col flex-1 gap-3">
        {/* Type + verified badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`badge text-xs ${ts.bg} ${ts.text}`}>
            {TYPE_ICON[r.type]} {ts.label}
          </span>
          {r.isVerified && (
            <span className="badge bg-emerald-500/10 text-emerald-400 text-xs flex items-center gap-1">
              <CheckCircle size={9} /> Verified
            </span>
          )}
          {r.isPremium && (
            <span className="badge bg-amber-500/10 text-amber-400 text-xs flex items-center gap-1">
              <Lock size={9} /> Premium
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          to={`/resources/${r._id}`}
          className="font-medium text-green-900 hover:text-white leading-snug text-sm group-hover:underline underline-offset-2 flex-1"
        >
          {r.title}
        </Link>

        {/* Meta row */}
        <div className="text-xs text-green-500 space-y-0.5">
          <div className="font-medium text-green-600">{r.module}</div>
          <div>{r.faculty} · Year {r.year} · Sem {r.semester}</div>
        </div>

        {/* Tags */}
        {r.moduleTags?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {r.moduleTags.slice(0, 3).map(t => (
              <span key={t} className="badge bg-green-100/50 text-green-500 text-xs">{t}</span>
            ))}
          </div>
        )}

        {/* Stars */}
        {r.avgRating > 0 && <Stars rating={r.avgRating} />}

        {/* Trust + downloads */}
        <div className="mt-auto space-y-1.5">
          <div className="flex justify-between text-xs text-green-500">
            <span className="flex items-center gap-1">
              <Download size={10} /> {r.downloads.toLocaleString()} downloads
            </span>
            <span className={`font-medium ${r.trustScore >= 80 ? 'text-emerald-400' : r.trustScore >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>
              {r.trustScore}%
            </span>
          </div>
          <TrustBar score={r.trustScore} />
        </div>

        {/* Action */}
        <div className="pt-1">
          {r.isPremium ? (
            isPurchased ? (
              <a
                href={r.fileUrl} target="_blank" rel="noreferrer"
                className="btn-primary py-1.5 text-xs w-full flex items-center justify-center gap-1"
              >
                <Download size={11} /> Download (Purchased)
              </a>
            ) : (
              <div className="flex gap-2">
                <span className="badge bg-amber-500/10 text-amber-400 self-center">LKR {r.price}</span>
                <button
                  onClick={() => { addToCart(r); toast.success('Added to cart!'); }}
                  disabled={alreadyInCart}
                  className="btn-secondary py-1.5 text-xs flex-1 flex items-center justify-center gap-1"
                >
                  <ShoppingCart size={11} />
                  {alreadyInCart ? 'In Cart' : 'Add to Cart'}
                </button>
              </div>
            )
          ) : (
            <Link
              to={`/resources/${r._id}`}
              className="btn-secondary py-1.5 text-xs w-full flex items-center justify-center gap-1.5"
            >
              <Download size={11} /> Free Download
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ResourcesPage() {
  const { user, cart, addToCart } = useAuth();

  const [resources, setResources]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);
  const [total, setTotal]           = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [activeType, setActiveType]   = useState('');
  const [facultySearch, setFacultySearch] = useState('');
  const [filters, setFilters] = useState({
    faculty: '', year: '', semester: '', isPremium: '', sortBy: '-createdAt',
  });

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page, limit: 12,
        ...(activeType               ? { type: activeType }               : {}),
        ...(filters.faculty          ? { faculty: filters.faculty }        : {}),
        ...(filters.year             ? { year: filters.year }              : {}),
        ...(filters.semester         ? { semester: filters.semester }      : {}),
        ...(filters.isPremium        ? { isPremium: filters.isPremium }    : {}),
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

  // Reset page when type/filters change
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

  // Counts by type for tab badges (approximated from current results + total)
  const countsByType = {
    '':             total,
    'lecture_note': resources.filter(r => r.type === 'lecture_note').length,
    'past_paper':   resources.filter(r => r.type === 'past_paper').length,
    'slide':        resources.filter(r => r.type === 'slide').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-green-900">Resources</h1>
          <p className="text-green-500 mt-1 text-sm">
            Browse lecture notes, past papers &amp; slides — {total} resources available
          </p>
        </div>
        {user && (
          <Link to="/upload" className="btn-primary flex items-center gap-2 shrink-0">
            <BookOpen size={15} /> Upload
          </Link>
        )}
      </div>

      {/* ── Type Tabs ── */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TYPE_TABS.map(tab => (
          <button
            key={tab.value}
            onClick={() => handleTypeTab(tab.value)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-150 border ${
              activeType === tab.value
                ? 'bg-green-100 border-teal-400 text-green-900 shadow-sm'
                : 'bg-white border-green-200 text-green-600 hover:text-green-800 hover:border-green-300'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}

        <div className="ml-auto shrink-0">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
              showFilters || hasActiveFilters
                ? 'bg-green-200 border-teal-400 text-green-900'
                : 'bg-white border-green-200 text-green-600 hover:text-green-800'
            }`}
          >
            <SlidersHorizontal size={14} />
            Filters
            {hasActiveFilters && (
              <span className="w-4 h-4 bg-teal-600 text-green-900 rounded-full text-xs flex items-center justify-center font-bold">
                {Object.values(filters).filter((v, i) => i < 4 && v).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ── Filter Panel ── */}
      {showFilters && (
        <div className="card p-5 space-y-4 animate-fade-up">
          <div className="flex items-center justify-between">
            <h3 className="text-green-700 font-medium text-sm">Filter Resources</h3>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300">
                <X size={12} /> Clear all
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Faculty search */}
            <div className="sm:col-span-2">
              <label className="block text-green-500 text-xs mb-1.5">Faculty</label>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-400" />
                <input
                  className="input py-2 pl-8 text-sm"
                  placeholder="Search faculty..."
                  value={facultySearch}
                  onChange={e => {
                    setFacultySearch(e.target.value);
                    handleFilter('faculty', e.target.value);
                  }}
                />
              </div>
              {/* Quick faculty buttons */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {FACULTIES.map(f => (
                  <button
                    key={f}
                    onClick={() => { setFacultySearch(f); handleFilter('faculty', f); }}
                    className={`badge text-xs cursor-pointer transition-all ${
                      filters.faculty === f
                        ? 'bg-teal-600 text-white'
                        : 'bg-green-50 text-green-600 hover:bg-green-200 hover:text-green-800'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Year */}
            <div>
              <label className="block text-green-500 text-xs mb-1.5">Year</label>
              <select className="input py-2 text-sm" value={filters.year} onChange={e => handleFilter('year', e.target.value)}>
                <option value="">All Years</option>
                {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>

            {/* Semester */}
            <div>
              <label className="block text-green-500 text-xs mb-1.5">Semester</label>
              <select className="input py-2 text-sm" value={filters.semester} onChange={e => handleFilter('semester', e.target.value)}>
                <option value="">All Semesters</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>
            </div>

            {/* Access */}
            <div>
              <label className="block text-green-500 text-xs mb-1.5">Access</label>
              <select className="input py-2 text-sm" value={filters.isPremium} onChange={e => handleFilter('isPremium', e.target.value)}>
                <option value="">All</option>
                <option value="false">Free Only</option>
                <option value="true">Premium Only</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* ── Active Filter Pills ── */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-green-400 text-xs">Active filters:</span>
          {filters.faculty && (
            <span className="badge bg-green-200 text-green-700 flex items-center gap-1 text-xs">
              {filters.faculty}
              <button onClick={() => { setFacultySearch(''); handleFilter('faculty', ''); }}><X size={10} /></button>
            </span>
          )}
          {filters.year && (
            <span className="badge bg-green-200 text-green-700 flex items-center gap-1 text-xs">
              Year {filters.year}
              <button onClick={() => handleFilter('year', '')}><X size={10} /></button>
            </span>
          )}
          {filters.semester && (
            <span className="badge bg-green-200 text-green-700 flex items-center gap-1 text-xs">
              Sem {filters.semester}
              <button onClick={() => handleFilter('semester', '')}><X size={10} /></button>
            </span>
          )}
          {filters.isPremium && (
            <span className="badge bg-green-200 text-green-700 flex items-center gap-1 text-xs">
              {filters.isPremium === 'true' ? 'Premium' : 'Free'}
              <button onClick={() => handleFilter('isPremium', '')}><X size={10} /></button>
            </span>
          )}
        </div>
      )}

      {/* ── Grid ── */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="card h-64 animate-pulse bg-green-50/30" />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-24 text-green-500 space-y-3">
          <FileText size={48} className="mx-auto opacity-30" />
          <p className="text-lg">No resources found</p>
          <p className="text-sm text-green-400">Try adjusting your filters or search terms</p>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="btn-secondary text-sm mt-2">Clear Filters</button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {resources.map(r => (
            <ResourceCard
              key={r._id}
              r={r}
              cart={cart}
              addToCart={addToCart}
              isPurchased={isPurchased(r)}
            />
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {pages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
          >
            ← Prev
          </button>
          <div className="flex gap-1">
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                  p === page ? 'bg-teal-600 text-white' : 'btn-secondary'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPage(p => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}

      {/* ── Result count ── */}
      {!loading && resources.length > 0 && (
        <p className="text-center text-green-400 text-xs">
          Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, total)} of {total} resources
        </p>
      )}
    </div>
  );
}
