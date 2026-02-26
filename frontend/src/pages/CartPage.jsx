import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ShoppingCart, Trash2, CreditCard, CheckCircle } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, clearCart, setUser, user } = useAuth();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(null);
  const [payForm, setPayForm] = useState({ cardNumber: '', cardName: '', expiry: '', cvv: '', method: 'card' });

  const total = cart.reduce((sum, r) => sum + (r.price || 0), 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setPaying(true);
    try {
      const res = await axios.post('/api/cart/checkout', {
        resourceIds: cart.map(r => r._id),
        paymentMethod: payForm.method,
        cardNumber: payForm.cardNumber,
        cardName: payForm.cardName,
        expiry: payForm.expiry,
        cvv: payForm.cvv,
      });
      setSuccess(res.data.transactions);
      // Update user's purchased resources
      const meRes = await axios.get('/api/auth/me');
      setUser(meRes.data.user);
      clearCart();
      toast.success('Payment successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally { setPaying(false); }
  };

  const formatCard = (val) => val.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle size={40} className="text-emerald-400" />
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-ink-100">Payment Successful!</h2>
          <p className="text-ink-500 mt-2">Your resources are now available to download.</p>
        </div>
        {success.map(tx => (
          <div key={tx._id} className="card p-4 text-left text-sm">
            <div className="text-ink-400">Transaction ID: <span className="font-mono text-ink-200">{tx.transactionId}</span></div>
            <div className="text-ink-400 mt-1">Amount: <span className="text-ink-200">LKR {tx.amount}</span></div>
          </div>
        ))}
        <div className="flex gap-3 justify-center">
          <Link to="/resources" className="btn-primary">Browse Resources</Link>
          <Link to="/profile" className="btn-secondary">My Purchases</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <ShoppingCart size={48} className="mx-auto text-ink-600" />
        <h2 className="text-xl font-display font-bold text-ink-300">Your cart is empty</h2>
        <Link to="/resources" className="btn-primary">Browse Premium Resources</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-3xl font-display font-bold text-ink-100">Cart</h1>
      <div className="grid md:grid-cols-[1fr,380px] gap-6">
        {/* Items */}
        <div className="space-y-3">
          {cart.map(r => (
            <div key={r._id} className="card p-4 flex items-center justify-between gap-3">
              <div>
                <Link to={`/resources/${r._id}`} className="font-medium text-ink-100 hover:text-ink-200">{r.title}</Link>
                <div className="text-ink-500 text-sm mt-0.5">{r.module} · {r.type?.replace('_', ' ')}</div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-medium text-ink-200">LKR {r.price}</span>
                <button onClick={() => removeFromCart(r._id)} className="text-rose-400 hover:text-rose-300"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
          <div className="flex justify-between text-ink-300 font-medium px-2 pt-2">
            <span>Total</span>
            <span>LKR {total}</span>
          </div>
        </div>

        {/* Payment */}
        <div className="card p-6 space-y-5 h-fit">
          <h2 className="font-display font-semibold text-ink-100 flex items-center gap-2"><CreditCard size={18} /> Payment</h2>
          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <label className="block text-ink-400 text-sm mb-1.5">Card Number</label>
              <input className="input font-mono" placeholder="1234 5678 9012 3456" required
                value={payForm.cardNumber} onChange={e => setPayForm({ ...payForm, cardNumber: formatCard(e.target.value) })} />
            </div>
            <div>
              <label className="block text-ink-400 text-sm mb-1.5">Cardholder Name</label>
              <input className="input" placeholder="John Smith" required
                value={payForm.cardName} onChange={e => setPayForm({ ...payForm, cardName: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-ink-400 text-sm mb-1.5">Expiry</label>
                <input className="input" placeholder="MM/YY" required maxLength={5}
                  value={payForm.expiry} onChange={e => setPayForm({ ...payForm, expiry: e.target.value })} />
              </div>
              <div>
                <label className="block text-ink-400 text-sm mb-1.5">CVV</label>
                <input className="input" placeholder="123" required maxLength={4} type="password"
                  value={payForm.cvv} onChange={e => setPayForm({ ...payForm, cvv: e.target.value })} />
              </div>
            </div>
            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-xs text-amber-400/70">
              This is a simulated payment system for demonstration purposes.
            </div>
            <button type="submit" disabled={paying} className="btn-primary w-full py-3 font-medium">
              {paying ? 'Processing...' : `Pay LKR ${total}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
