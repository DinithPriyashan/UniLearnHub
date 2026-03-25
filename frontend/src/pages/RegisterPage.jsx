import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookMarked } from 'lucide-react';

const faculties = ['Engineering','Science','Business','Medicine','Arts & Humanities','Law','Computing','Education'];

export default function RegisterPage() {
  const [form, setForm] = useState({ name:'', email:'', password:'', faculty:'', year:'1' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to UniLearn Hub+');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="card p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-teal-600 rounded-2xl flex items-center justify-center mx-auto">
              <BookMarked size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-display font-bold text-green-900">Create Account</h1>
            <p className="text-green-600 text-sm">Join the smart academic community</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Full Name</label>
              <input className="input" placeholder="John Smith" required
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Email</label>
              <input type="email" className="input" placeholder="you@university.edu" required
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Password</label>
              <input type="password" className="input" placeholder="Min 6 characters" required
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-green-800 text-sm font-medium mb-1.5">Faculty</label>
                <select className="input" value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })}>
                  <option value="">Select</option>
                  {faculties.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-green-800 text-sm font-medium mb-1.5">Year</label>
                <select className="input" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>
                  {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-medium">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-green-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
