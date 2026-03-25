import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Search, BookOpen, MessageSquare } from 'lucide-react';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery]   = useState(searchParams.get('q') || '');
  const [results, setResults] = useState({ resources:[], questions:[] });
  const [loading, setLoading] = useState(false);
  const [type, setType]     = useState('all');

  const doSearch = async (q = query) => {
    if (!q.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get('/api/search', { params:{ q, type: type!=='all'?type:undefined } });
      setResults(res.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) { setQuery(q); doSearch(q); }
  }, []);

  const handleSearch = (e) => { e.preventDefault(); setSearchParams({ q:query }); doSearch(); };

  const total = results.resources.length + results.questions.length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-green-900">Smart Search</h1>
        <p className="text-green-600 mt-1">Search across all resources and questions</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-green-400" />
          <input className="input pl-9" placeholder="Search notes, past papers, questions..."
            value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <select className="input w-32" value={type} onChange={e => setType(e.target.value)}>
          <option value="all">All</option>
          <option value="resource">Resources</option>
          <option value="question">Questions</option>
        </select>
        <button type="submit" className="btn-primary px-6">Search</button>
      </form>

      {loading && <div className="text-center py-10 text-green-500">Searching...</div>}

      {!loading && query && (
        <div className="space-y-6">
          <p className="text-green-600 text-sm">
            {total} results for "<span className="text-green-900 font-medium">{query}</span>"
          </p>

          {results.resources.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display font-semibold text-green-800 flex items-center gap-2">
                <BookOpen size={16} className="text-teal-600" /> Resources ({results.resources.length})
              </h2>
              {results.resources.map(r => (
                <Link key={r._id} to={`/resources/${r._id}`} className="card card-hover p-4 block space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-medium text-green-900">{r.title}</h3>
                    <div className="flex gap-2 shrink-0">
                      {r.isPremium && <span className="badge bg-amber-50 text-amber-700 text-xs">Premium</span>}
                      <span className="badge bg-teal-50 text-teal-700 text-xs">{r.type?.replace('_',' ')}</span>
                    </div>
                  </div>
                  <p className="text-green-600 text-sm">{r.module} · {r.faculty} · Trust: {r.trustScore}%</p>
                </Link>
              ))}
            </div>
          )}

          {results.questions.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display font-semibold text-green-800 flex items-center gap-2">
                <MessageSquare size={16} className="text-emerald-600" /> Questions ({results.questions.length})
              </h2>
              {results.questions.map(q => (
                <Link key={q._id} to={`/questions/${q._id}`} className="card card-hover p-4 block space-y-1">
                  <h3 className="font-medium text-green-900">{q.title}</h3>
                  <p className="text-green-600 text-sm line-clamp-1">{q.content}</p>
                  <div className="text-xs text-green-500">{q.module} · {q.answers?.length||0} answers</div>
                </Link>
              ))}
            </div>
          )}

          {total === 0 && (
            <div className="text-center py-10 text-green-500">No results found for "{query}"</div>
          )}
        </div>
      )}

      {!query && (
        <div className="text-center py-20 text-green-400 space-y-3">
          <Search size={48} className="mx-auto opacity-30" />
          <p>Enter a query to search across resources and questions</p>
        </div>
      )}
    </div>
  );
}
