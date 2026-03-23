import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { ShoppingCart, Trash2, CreditCard, CheckCircle } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, clearCart, setUser } = useAuth();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(null);
  const [payForm, setPayForm] = useState({ cardNumber:'', cardName:'', expiry:'', cvv:'', method:'card' });

  const total = cart.reduce((s, r) => s + (r.price||0), 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setPaying(true);
    try {
      const res = await axios.post('/api/cart/checkout', {
        resourceIds: cart.map(r=>r._id),
        paymentMethod: payForm.method,
        cardNumber: payForm.cardNumber,
        cardName: payForm.cardName,
        expiry: payForm.expiry,
        cvv: payForm.cvv,
      });
      setSuccess(res.data.transactions);
      const meRes = await axios.get('/api/auth/me');
      setUser(meRes.data.user);
      clearCart();
      toast.success('Payment successful!');
    } catch (err) { toast.error(err.response?.data?.message || 'Payment failed'); }
    finally { setPaying(false); }
  };

  const formatCard = (v) => v.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19);

  if (success) return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
        <CheckCircle size={40} className="text-emerald-600" />
      </div>
      <div>
        <h2 className="text-2xl font-display font-bold text-green-900">Payment Successful!</h2>
        <p className="text-green-600 mt-2">Your resources are now available to download.</p>
      </div>
      {success.map(tx => (
        <div key={tx._id} className="card p-4 text-left text-sm space-y-1">
          <div className="text-green-700">Transaction ID: <span className="font-mono text-green-900">{tx.transactionId}</span></div>
          <div className="text-green-700">Amount: <span className="font-medium text-green-900">LKR {tx.amount}</span></div>
        </div>
      ))}
      <div className="flex gap-3 justify-center">
        <Link to="/resources" className="btn-primary">Browse Resources</Link>
        <Link to="/profile" className="btn-secondary">My Purchases</Link>
      </div>
    </div>
  );

  if (cart.length === 0) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
      <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto">
        <ShoppingCart size={32} className="text-green-400" />
      </div>
      <h2 className="text-xl font-display font-bold text-green-800">Your cart is empty</h2>
      <p className="text-green-600 text-sm">Add premium resources to your cart to purchase them.</p>
      <Link to="/resources" className="btn-primary inline-flex">Browse Premium Resources</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-3xl font-display font-bold text-green-900">Cart</h1>
      <div className="grid md:grid-cols-[1fr,380px] gap-6">
        {/* Items */}
        <div className="space-y-3">
          {cart.map(r => (
            <div key={r._id} className="card p-4 flex items-center justify-between gap-3">
              <div>
                <Link to={`/resources/${r._id}`} className="font-medium text-green-900 hover:text-teal-700">{r.title}</Link>
                <div className="text-green-600 text-sm mt-0.5">{r.module} · {r.type?.replace('_',' ')}</div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-medium text-green-900">LKR {r.price}</span>
                <button onClick={() => removeFromCart(r._id)} className="text-rose-400 hover:text-rose-600 transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
          <div className="flex justify-between text-green-800 font-medium px-2 pt-2">
            <span>Total</span>
            <span>LKR {total}</span>
          </div>
        </div>

        {/* Payment */}
        <div className="card p-6 space-y-5 h-fit">
          <h2 className="font-display font-semibold text-green-900 flex items-center gap-2">
            <CreditCard size={18} className="text-teal-600" /> Payment
          </h2>
          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <label className="block text-green-700 text-sm mb-1.5">Card Number</label>
              <input className="input font-mono" placeholder="1234 5678 9012 3456" required
                value={payForm.cardNumber} onChange={e => setPayForm({...payForm,cardNumber:formatCard(e.target.value)})} />
            </div>
            <div>
              <label className="block text-green-700 text-sm mb-1.5">Cardholder Name</label>
              <input className="input" placeholder="John Smith" required
                value={payForm.cardName} onChange={e => setPayForm({...payForm,cardName:e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-green-700 text-sm mb-1.5">Expiry</label>
                <input className="input" placeholder="MM/YY" required maxLength={5}
                  value={payForm.expiry} onChange={e => setPayForm({...payForm,expiry:e.target.value})} />
              </div>
              <div>
                <label className="block text-green-700 text-sm mb-1.5">CVV</label>
                <input className="input" placeholder="123" required maxLength={4} type="password"
                  value={payForm.cvv} onChange={e => setPayForm({...payForm,cvv:e.target.value})} />
              </div>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700">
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
