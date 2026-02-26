import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookOpen, Download, Star, Shield, ShoppingCart, Filter, ChevronDown, FileText } from 'lucide-react';

const TrustBar = ({ score }) => (
  <div className="h-1 rounded-full bg-ink-800 overflow-hidden">
    <div className="h-full rounded-full" style={{ width: `${score}%`, background: score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#f43f5e' }} />
  </div>
);

const typeLabel = { lecture_note: 'Lecture Note', past_paper: 'Past Paper', slide: 'Slide', other: 'Other' };
const typeColors = { lecture_note: 'bg-ink-800 text-ink-300', past_paper: 'bg-amber-500/10 text-amber-400', slide: 'bg-emerald-500/10 text-emerald-400', other: 'bg-rose-500/10 text-rose-400' };

export default function ResourcesPage() {
  const { user, cart, addToCart } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filters, setFilters] = useState({ type: '', faculty: '', year: '', semester: '', isPremium: '' });

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
      const res = await axios.get('/api/resources', { params });
      setResources(res.data.resources);
      setPages(res.data.pages);
    } catch { toast.error('Failed to load resources'); }
    finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { fetchResources(); }, [fetchResources]);

  const handleFilter = (key, val) => { setFilters(f => ({ ...f, [key]: val })); setPage(1); };

  const isPurchased = (r) => user?.purchasedResources?.some(p => (p._id || p) === r._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink-100">Resources</h1>
          <p className="text-ink-500 mt-1">Browse lecture notes, past papers & slides</p>
        </div>
        {user && <Link to="/upload" className="btn-primary flex items-center gap-2"><BookOpen size={15} /> Upload</Link>}
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <Filter size={16} className="text-ink-500" />
        {[
          { key: 'type', label: 'Type', opts: [['', 'All Types'], ['lecture_note', 'Lecture Notes'], ['past_paper', 'Past Papers'], ['slide', 'Slides']] },
          { key: 'year', label: 'Year', opts: [['', 'All Years'], ...Array.from({ length: 5 }, (_, i) => [String(i+1), `Year ${i+1}`])] },
          { key: 'semester', label: 'Semester', opts: [['', 'All Semesters'], ['1', 'Semester 1'], ['2', 'Semester 2']] },
          { key: 'isPremium', label: 'Access', opts: [['', 'All'], ['false', 'Free'], ['true', 'Premium']] },
        ].map(({ key, opts }) => (
          <select key={key} className="input py-1.5 w-auto text-sm" value={filters[key]} onChange={e => handleFilter(key, e.target.value)}>
            {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <div key={i} className="card h-48 animate-pulse bg-ink-900/30" />)}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-20 text-ink-500">
          <FileText size={40} className="mx-auto mb-3 opacity-40" />
          <p>No resources found</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map(r => (
            <div key={r._id} className="card card-hover p-5 space-y-4 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <Link to={`/resources/${r._id}`} className="font-medium text-ink-100 hover:text-ink-200 leading-snug flex-1">{r.title}</Link>
                <span className={`badge shrink-0 ${typeColors[r.type] || 'bg-ink-800 text-ink-400'}`}>{typeLabel[r.type] || r.type}</span>
              </div>
              <div className="space-y-1 text-xs text-ink-500">
                <div>{r.faculty} · Year {r.year} · Sem {r.semester}</div>
                <div className="text-ink-400">{r.module}</div>
              </div>
              <div className="flex flex-wrap gap-1">
                {r.moduleTags?.slice(0, 3).map(t => <span key={t} className="badge bg-ink-800/60 text-ink-400 text-xs">{t}</span>)}
              </div>
              <div className="space-y-1 mt-auto">
                <div className="flex justify-between text-xs text-ink-500">
                  <span className="flex items-center gap-1">
                    {r.isVerified && <Shield size={10} className="text-emerald-400" />}
                    <Download size={10} /> {r.downloads}
                  </span>
                  <span className="text-ink-400 font-medium">Trust: {r.trustScore}%</span>
                </div>
                <TrustBar score={r.trustScore} />
              </div>
              <div className="flex items-center justify-between mt-auto">
                {r.isPremium ? (
                  <div className="flex items-center gap-2 w-full">
                    <span className="badge bg-amber-500/10 text-amber-400">LKR {r.price}</span>
                    {isPurchased(r) ? (
                      <a href={r.fileUrl} target="_blank" rel="noreferrer" className="btn-primary py-1.5 text-xs flex-1 text-center">Download</a>
                    ) : (
                      <button onClick={() => { addToCart(r); toast.success('Added to cart'); }} className="btn-secondary py-1.5 text-xs flex-1 flex items-center justify-center gap-1" disabled={cart.some(c => c._id === r._id)}>
                        <ShoppingCart size={11} /> {cart.some(c => c._id === r._id) ? 'In Cart' : 'Add to Cart'}
                      </button>
                    )}
                  </div>
                ) : (
                  <Link to={`/resources/${r._id}`} className="btn-secondary py-1.5 text-xs flex items-center gap-1.5">
                    <Download size={11} /> Free Download
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${p === page ? 'bg-ink-500 text-white' : 'btn-secondary'}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  );
}
