import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { MessageSquare, AlertCircle } from 'lucide-react';

const faculties = ['Engineering', 'Science', 'Business', 'Medicine', 'Arts & Humanities', 'Law', 'Computing', 'Education'];

export default function AskQuestionPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [pendingForm, setPendingForm] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', module: '', faculty: '', year: '1' });

  const handleSubmit = async (e, force = false) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const endpoint = force ? '/api/questions/force' : '/api/questions';
      const res = await axios.post(endpoint, form);
      if (res.data.hasSimilar) {
        setSimilar(res.data.similar);
        setPendingForm(form);
        setLoading(false);
        return;
      }
      toast.success('Question posted! +5 points');
      navigate(`/questions/${res.data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post');
    } finally { setLoading(false); }
  };

  const handleForce = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/questions/force', pendingForm);
      toast.success('Question posted! +5 points');
      navigate(`/questions/${res.data.question._id}`);
    } catch { toast.error('Failed'); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="card p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink-100">Ask a Question</h1>
          <p className="text-ink-500 mt-1">Be specific and detailed for better answers. +5 points on post.</p>
        </div>

        {/* Similar Questions Warning */}
        {similar.length > 0 && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-3">
            <p className="text-amber-400 font-medium flex items-center gap-2"><AlertCircle size={16} /> Similar questions found. Check these first:</p>
            {similar.map(q => (
              <Link key={q._id} to={`/questions/${q._id}`} className="block text-ink-300 hover:text-ink-100 text-sm underline">{q.title}</Link>
            ))}
            <div className="flex gap-3 pt-1">
              <button onClick={handleForce} disabled={loading} className="btn-primary text-sm py-2">Post Anyway</button>
              <button onClick={() => setSimilar([])} className="btn-secondary text-sm py-2">Edit Question</button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-ink-300 text-sm font-medium mb-1.5">Question Title *</label>
            <input className="input" placeholder="e.g. How does dynamic programming differ from greedy algorithms?" required
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="block text-ink-300 text-sm font-medium mb-1.5">Details *</label>
            <textarea className="input h-40 resize-none" placeholder="Explain your question in detail..." required
              value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-ink-300 text-sm font-medium mb-1.5">Module *</label>
              <input className="input" placeholder="CS3012" required
                value={form.module} onChange={e => setForm({ ...form, module: e.target.value })} />
            </div>
            <div>
              <label className="block text-ink-300 text-sm font-medium mb-1.5">Faculty</label>
              <select className="input" value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })}>
                <option value="">Select</option>
                {faculties.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 font-medium flex items-center justify-center gap-2">
            <MessageSquare size={16} /> {loading ? 'Posting...' : 'Post Question (+5 pts)'}
          </button>
        </form>
      </div>
    </div>
  );
}
