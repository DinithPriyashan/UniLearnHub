import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { ThumbsUp, Award, MessageSquare, AlertTriangle, CheckCircle } from 'lucide-react';

export default function QuestionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get(`/api/questions/${id}`).then(res => { setQuestion(res.data.question); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleAnswer = async () => {
    if (!answerContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await axios.post(`/api/questions/${id}/answers`, { content: answerContent });
      setQuestion(res.data.question);
      setAnswerContent('');
      toast.success('Answer submitted! +15 points');
    } catch { toast.error('Failed to submit'); } finally { setSubmitting(false); }
  };

  const handleUpvoteQuestion = async () => {
    if (!user) { toast.error('Please login'); return; }
    try {
      const res = await axios.post(`/api/questions/${id}/upvote`);
      setQuestion(q => ({ ...q, upvotes: Array(res.data.upvotes).fill({}) }));
    } catch {}
  };

  const handleUpvoteAnswer = async (answerId) => {
    if (!user) { toast.error('Please login'); return; }
    try {
      const res = await axios.post(`/api/questions/${id}/answers/${answerId}/upvote`);
      setQuestion(q => ({ ...q, answers: q.answers.map(a => a._id === answerId ? { ...a, upvotes: Array(res.data.upvotes).fill({}) } : a) }));
    } catch {}
  };

  const handleMarkBest = async (answerId) => {
    try {
      const res = await axios.put(`/api/questions/${id}/answers/${answerId}/best`);
      setQuestion(res.data.question);
      toast.success('Best answer marked! +25 points awarded');
    } catch { toast.error('Failed'); }
  };

  const handleReport = async () => {
    const reason = prompt('Reason:');
    if (!reason) return;
    await axios.post(`/api/questions/${id}/report`, { reason });
    toast.success('Reported');
  };

  if (loading) return <div className="max-w-3xl mx-auto p-8"><div className="card h-48 animate-pulse" /></div>;
  if (!question) return <div className="text-center py-20 text-ink-500">Question not found</div>;

  const bestAnswer = question.answers?.find(a => a.isBestAnswer);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Question */}
      <div className="card p-6 space-y-4">
        <div className="flex gap-2 flex-wrap">
          <span className="badge bg-ink-800 text-ink-400">{question.module}</span>
          {question.faculty && <span className="badge bg-ink-800/60 text-ink-500">{question.faculty}</span>}
          {bestAnswer && <span className="badge bg-emerald-500/10 text-emerald-400 flex items-center gap-1"><CheckCircle size={10} /> Answered</span>}
        </div>
        <h1 className="text-xl font-display font-bold text-ink-100">{question.title}</h1>
        <p className="text-ink-400 leading-relaxed whitespace-pre-wrap">{question.content}</p>
        <div className="flex items-center gap-4 text-sm text-ink-500">
          <span className="font-medium text-ink-300">{question.author?.name}</span>
          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleUpvoteQuestion} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ink-800/40 hover:bg-ink-800 text-ink-400 hover:text-ink-200 transition-all text-sm">
            <ThumbsUp size={13} /> {question.upvotes?.length || 0}
          </button>
          <button onClick={handleReport} className="btn-ghost text-xs text-rose-400"><AlertTriangle size={12} /> Report</button>
        </div>
      </div>

      {/* Best Answer */}
      {bestAnswer && (
        <div className="card border-emerald-500/30 bg-emerald-500/5 p-5 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-medium text-sm"><Award size={15} /> Best Answer</div>
          <p className="text-ink-300 leading-relaxed whitespace-pre-wrap">{bestAnswer.content}</p>
          <div className="flex items-center gap-3 text-sm text-ink-500">
            <span>{bestAnswer.author?.name}</span>
            <span className="badge bg-emerald-500/10 text-emerald-400">{bestAnswer.author?.points} pts</span>
          </div>
        </div>
      )}

      {/* All Answers */}
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-ink-100 text-lg flex items-center gap-2">
          <MessageSquare size={18} /> {question.answers?.length || 0} Answers
        </h2>
        {question.answers?.filter(a => !a.isBestAnswer).map(a => (
          <div key={a._id} className="card p-5 space-y-3">
            <p className="text-ink-300 leading-relaxed whitespace-pre-wrap">{a.content}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm text-ink-500">
                <span className="font-medium text-ink-400">{a.author?.name}</span>
                <span className="text-xs badge bg-ink-800 text-ink-500">{a.author?.points} pts</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleUpvoteAnswer(a._id)} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ink-800/40 hover:bg-ink-800 text-ink-400 hover:text-ink-200 text-xs transition-all">
                  <ThumbsUp size={11} /> {a.upvotes?.length || 0}
                </button>
                {user?._id === question.author?._id && !question.answers?.some(ans => ans.isBestAnswer) && (
                  <button onClick={() => handleMarkBest(a._id)} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs transition-all">
                    <Award size={11} /> Mark Best
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Answer Form */}
      {user ? (
        <div className="card p-5 space-y-3">
          <h3 className="font-display font-semibold text-ink-100">Your Answer</h3>
          <textarea className="input h-36 resize-none" placeholder="Write a detailed, helpful answer..."
            value={answerContent} onChange={e => setAnswerContent(e.target.value)} />
          <button onClick={handleAnswer} disabled={submitting || !answerContent.trim()} className="btn-primary">
            {submitting ? 'Submitting...' : 'Submit Answer (+15 pts)'}
          </button>
        </div>
      ) : (
        <div className="card p-5 text-center text-ink-500">
          <a href="/login" className="text-ink-300 hover:text-ink-100">Login to answer this question</a>
        </div>
      )}
    </div>
  );
}
