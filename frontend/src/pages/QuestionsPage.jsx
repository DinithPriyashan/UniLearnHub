import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MessageSquare, ThumbsUp, Eye, Award, Filter, CheckCircle } from 'lucide-react';

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ module: '', faculty: '' });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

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
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      setQuestions([]);
      setPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold text-green-900">
            Q&amp;A Forum
          </h1>
          <p className="text-green-600 mt-1">
            Ask and answer module-related questions
          </p>
        </div>

        <Link to="/ask" className="btn-primary flex items-center gap-2">
          <MessageSquare size={15} />
          Ask Question
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <Filter size={16} className="text-green-500" />

        <input
          className="input py-1.5 text-sm w-40"
          placeholder="Module..."
          value={filters.module}
          onChange={(e) => {
            setFilters((f) => ({ ...f, module: e.target.value }));
            setPage(1);
          }}
        />

        <input
          className="input py-1.5 text-sm w-40"
          placeholder="Faculty..."
          value={filters.faculty}
          onChange={(e) => {
            setFilters((f) => ({ ...f, faculty: e.target.value }));
            setPage(1);
          }}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array(5)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="card h-24 animate-pulse" />
            ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center py-20 text-green-500">
          <MessageSquare size={40} className="mx-auto mb-3 opacity-40" />
          <p>No questions yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => {
            const hasBestAnswer = q.answers?.some((a) => a.isBestAnswer);

            return (
              <Link
                key={q._id}
                to={`/questions/${q._id}`}
                className="card card-hover p-5 block space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <h3 className="font-medium text-green-900 leading-snug">
                      {q.title}
                    </h3>
                    <p className="text-green-600 text-sm line-clamp-2">
                      {q.content}
                    </p>
                  </div>

                  {hasBestAnswer && (
                    <span className="badge bg-emerald-50 text-emerald-700 shrink-0 flex items-center gap-1 border border-emerald-200">
                      <CheckCircle size={10} />
                      Best Answer
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-green-500 flex-wrap">
                  <span className="badge bg-teal-50 text-teal-700">
                    {q.module}
                  </span>

                  {q.faculty && (
                    <span className="badge bg-green-50 text-green-600">
                      {q.faculty}
                    </span>
                  )}

                  <span className="flex items-center gap-1">
                    <ThumbsUp size={11} />
                    {q.upvotes?.length || 0}
                  </span>

                  <span className="flex items-center gap-1">
                    <MessageSquare size={11} />
                    {q.answers?.length || 0} answers
                  </span>

                  <span className="flex items-center gap-1">
                    <Eye size={11} />
                    {q.views || 0}
                  </span>

                  {hasBestAnswer && (
                    <span className="flex items-center gap-1 text-emerald-600 font-medium">
                      <Award size={11} />
                      Resolved
                    </span>
                  )}

                  <span className="ml-auto text-green-400">
                    by {q.author?.name?.split(' ')[0] || 'Unknown'}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 flex-wrap">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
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
      )}
    </div>
  );
}