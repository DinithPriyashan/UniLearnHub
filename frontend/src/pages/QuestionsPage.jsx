import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  MessageSquare,
  ThumbsUp,
  Eye,
  Award,
  Filter,
  CheckCircle,
  FileText,
  ListChecks,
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

export default function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    module: '',
    faculty: '',
    questionType: '',
  });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        ...Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value !== '')
        ),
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

  const essayQuestions = questions.filter(
    (q) => (q.questionType || 'essay') === 'essay'
  );

  const mcqQuestions = questions.filter(
    (q) => (q.questionType || 'essay') === 'mcq'
  );

  const mcqMultipleChoiceQuestions = questions.filter(
    (q) => (q.questionType || 'essay') === 'multiple_choice_question'
  );

  const renderQuestionCard = (q) => {
    const questionType = q.questionType || 'essay';
    const isEssay = questionType === 'essay';
    const isMultipleChoice = questionType === 'multiple_choice_question';
    const isMcq = questionType === 'mcq';
    const hasBestAnswer = q.answers?.some((a) => a.isBestAnswer);
    const mcqResponseCount = q.mcqResponses?.length || 0;

    return (
      <Link
        key={q._id}
        to={`/questions/${q._id}`}
        className="card card-hover p-5 block space-y-3 transition-transform transform hover:scale-105"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-medium text-green-900 leading-snug hover:text-green-700 transition duration-300">
                {q.title}
              </h3>

              <span
                className={`badge shrink-0 flex items-center gap-1 border ${
                  isEssay
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : isMultipleChoice
                    ? 'bg-blue-600 text-white border-blue-700'
                    : 'bg-yellow-600 text-white border-yellow-700'
                }`}
              >
                {isEssay ? <FileText size={10} /> : <ListChecks size={10} />}
                {isEssay
                  ? 'Essay'
                  : isMultipleChoice
                  ? 'Multiple Choice Question'
                  : 'MCQ'}
              </span>
            </div>

            <p className="text-green-600 text-sm line-clamp-2">{q.content}</p>
          </div>

          {isEssay && hasBestAnswer && (
            <span className="badge bg-emerald-600 text-white shrink-0 flex items-center gap-1 border border-emerald-700">
              <CheckCircle size={10} />
              Best Answer
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs text-green-500 flex-wrap">
          <span className="badge bg-teal-600 text-white">{q.module}</span>

          {q.faculty && (
            <span className="badge bg-green-600 text-white">{q.faculty}</span>
          )}

          <span className="flex items-center gap-1">
            <ThumbsUp size={11} />
            {q.upvotes?.length || 0}
          </span>

          {isEssay ? (
            <span className="flex items-center gap-1">
              <MessageSquare size={11} />
              {q.answers?.length || 0} answers
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <ListChecks size={11} />
              {mcqResponseCount} responses
            </span>
          )}

          <span className="flex items-center gap-1">
            <Eye size={11} />
            {q.views || 0}
          </span>

          {isEssay && hasBestAnswer && (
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
  };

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

      <div className="card p-4 flex flex-wrap gap-3 items-center bg-light-gray rounded-lg">
        <Filter size={16} className="text-dark" />

        <input
          className="input py-1.5 text-sm w-40 bg-light-gray text-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
          placeholder="Module..."
          value={filters.module}
          onChange={(e) => {
            setFilters((prev) => ({ ...prev, module: e.target.value }));
            setPage(1);
          }}
        />

        <select
          className="input py-1.5 text-sm w-48 bg-light-gray text-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={filters.faculty}
          onChange={(e) => {
            setFilters((prev) => ({ ...prev, faculty: e.target.value }));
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

        <select
          className="input py-1.5 text-sm w-52 bg-light-gray text-dark rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={filters.questionType}
          onChange={(e) => {
            setFilters((prev) => ({ ...prev, questionType: e.target.value }));
            setPage(1);
          }}
        >
          <option value="">All Types</option>
          <option value="essay">Essay</option>
          <option value="mcq">MCQ</option>
          <option value="multiple_choice_question">
            Multiple Choice Question
          </option>
        </select>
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
          <p>No questions found for selected filters</p>
        </div>
      ) : (
        <div className="space-y-8">
          {(filters.questionType === '' || filters.questionType === 'essay') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-indigo-700" />
                <h2 className="text-xl font-semibold text-green-900">
                  Essay Questions
                </h2>
                <span className="badge bg-indigo-600 text-white">
                  {essayQuestions.length}
                </span>
              </div>

              {essayQuestions.length === 0 ? (
                <div className="card p-6 text-green-500 text-sm">
                  No essay questions found.
                </div>
              ) : (
                <div className="space-y-3">
                  {essayQuestions.map((q) => renderQuestionCard(q))}
                </div>
              )}
            </div>
          )}

          {(filters.questionType === '' || filters.questionType === 'mcq') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ListChecks size={18} className="text-yellow-700" />
                <h2 className="text-xl font-semibold text-green-900">
                  MCQ Questions
                </h2>
                <span className="badge bg-yellow-600 text-white">
                  {mcqQuestions.length}
                </span>
              </div>

              {mcqQuestions.length === 0 ? (
                <div className="card p-6 text-green-500 text-sm">
                  No MCQ questions found.
                </div>
              ) : (
                <div className="space-y-3">
                  {mcqQuestions.map((q) => renderQuestionCard(q))}
                </div>
              )}
            </div>
          )}

          {(filters.questionType === '' ||
            filters.questionType === 'multiple_choice_question') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ListChecks size={18} className="text-blue-700" />
                <h2 className="text-xl font-semibold text-green-900">
                  Multiple Choice Questions
                </h2>
                <span className="badge bg-blue-600 text-white">
                  {mcqMultipleChoiceQuestions.length}
                </span>
              </div>

              {mcqMultipleChoiceQuestions.length === 0 ? (
                <div className="card p-6 text-green-500 text-sm">
                  No Multiple Choice questions found.
                </div>
              ) : (
                <div className="space-y-3">
                  {mcqMultipleChoiceQuestions.map((q) => renderQuestionCard(q))}
                </div>
              )}
            </div>
          )}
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