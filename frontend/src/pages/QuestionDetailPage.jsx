import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { ThumbsUp, Award, MessageSquare, AlertTriangle, CheckCircle } from 'lucide-react';

export default function QuestionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [question, setQuestion]       = useState(null);
  const [loading, setLoading]         = useState(true);
  const [answerContent, setAnswerContent] = useState('');
  const [submitting, setSubmitting]   = useState(false);

  useEffect(() => {
    axios.get(`/api/questions/${id}`)
      .then(res => { setQuestion(res.data.question); setLoading(false); })
      .catch(() => setLoading(false));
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
    const res = await axios.post(`/api/questions/${id}/upvote`);
    setQuestion(q => ({ ...q, upvotes: Array(res.data.upvotes).fill({}) }));
  };

  const handleUpvoteAnswer = async (answerId) => {
    if (!user) { toast.error('Please login'); return; }
    const res = await axios.post(`/api/questions/${id}/answers/${answerId}/upvote`);
    setQuestion(q => ({ ...q, answers: q.answers.map(a => a._id===answerId ? {...a, upvotes:Array(res.data.upvotes).fill({})} : a) }));
  };

  const handleMarkBest = async (answerId) => {
    const res = await axios.put(`/api/questions/${id}/answers/${answerId}/best`);
    setQuestion(res.data.question);
    toast.success('Best answer marked! +25 points awarded');
  };

  const handleReport = async () => {
    const reason = prompt('Reason:');
    if (!reason) return;
    await axios.post(`/api/questions/${id}/report`, { reason });
    toast.success('Reported');
  };

  if (loading) return <div className="max-w-3xl mx-auto p-8"><div className="card h-48 animate-pulse" /></div>;
  if (!question) return <div className="text-center py-20 text-green-600">Question not found</div>;

  const bestAnswer = question.answers?.find(a => a.isBestAnswer);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">

      {/* Question */}
      <div className="card p-6 space-y-4">
        <div className="flex gap-2 flex-wrap">
          <span className="badge bg-teal-50 text-teal-700">{question.module}</span>
          {question.faculty && <span className="badge bg-green-50 text-green-600">{question.faculty}</span>}
          {bestAnswer && (
            <span className="badge bg-emerald-50 text-emerald-700 flex items-center gap-1 border border-emerald-200">
              <CheckCircle size={10} /> Answered
            </span>
          )}
        </div>
        <h1 className="text-xl font-display font-bold text-green-900">{question.title}</h1>
        <p className="text-green-700 leading-relaxed whitespace-pre-wrap">{question.content}</p>
        <div className="flex items-center gap-4 text-sm text-green-500">
          <span className="font-medium text-green-700">{question.author?.name}</span>
          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleUpvoteQuestion}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 hover:bg-teal-50 border border-green-200 hover:border-teal-300 text-green-600 hover:text-teal-700 transition-all text-sm">
            <ThumbsUp size={13} /> {question.upvotes?.length||0}
          </button>
          <button onClick={handleReport} className="btn-ghost text-xs text-rose-500 flex items-center gap-1">
            <AlertTriangle size={12} /> Report
          </button>
        </div>
      </div>

      {/* Best Answer */}
      {bestAnswer && (
        <div className="card border-emerald-300 bg-emerald-50 p-5 space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 font-medium text-sm">
            <Award size={15} /> Best Answer
          </div>
          <p className="text-green-800 leading-relaxed whitespace-pre-wrap">{bestAnswer.content}</p>
          <div className="flex items-center gap-3 text-sm text-green-600">
            <span>{bestAnswer.author?.name}</span>
            <span className="badge bg-emerald-100 text-emerald-700">{bestAnswer.author?.points} pts</span>
          </div>
        </div>
      )}

      {/* All Answers */}
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-green-900 text-lg flex items-center gap-2">
          <MessageSquare size={18} /> {question.answers?.length||0} Answers
        </h2>
        {question.answers?.filter(a => !a.isBestAnswer).map(a => (
          <div key={a._id} className="card p-5 space-y-3">
            <p className="text-green-800 leading-relaxed whitespace-pre-wrap">{a.content}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm text-green-500">
                <span className="font-medium text-green-700">{a.author?.name}</span>
                <span className="badge bg-green-50 text-green-600 border border-green-200 text-xs">{a.author?.points} pts</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleUpvoteAnswer(a._id)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-50 hover:bg-teal-50 border border-green-200 text-green-600 text-xs transition-all">
                  <ThumbsUp size={11} /> {a.upvotes?.length||0}
                </button>
                {user?._id===question.author?._id && !question.answers?.some(ans=>ans.isBestAnswer) && (
                  <button onClick={() => handleMarkBest(a._id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs transition-all hover:bg-emerald-100">
                    <Award size={11} /> Mark Best
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Answer form */}
      {user ? (
        <div className="card p-5 space-y-3">
          <h3 className="font-display font-semibold text-green-900">Your Answer</h3>
          <textarea className="input h-36 resize-none" placeholder="Write a detailed, helpful answer..."
            value={answerContent} onChange={e => setAnswerContent(e.target.value)} />
          <button onClick={handleAnswer} disabled={submitting||!answerContent.trim()} className="btn-primary">
            {submitting ? 'Submitting...' : 'Submit Answer (+15 pts)'}
          </button>
        </div>
      ) : (
        <div className="card p-5 text-center text-green-600">
          <a href="/login" className="text-teal-600 hover:text-teal-700 font-medium">Login to answer this question</a>
        </div>
      )}
    </div>
  );
}
