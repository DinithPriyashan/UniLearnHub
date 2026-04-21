import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  ShoppingCart, Trash2, CreditCard, CheckCircle, Lock,
  Sparkles, ArrowRight, ShieldCheck, Package, FileText,
  ArrowLeft, Star, Loader, Tag, Receipt, Wallet,
  AlertTriangle, GraduationCap, X, Gift, AlertCircle
} from 'lucide-react';

// ─── FadeIn ───────────────────────────────────────────────────────────────────

function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Animated Check ───────────────────────────────────────────────────────────

function AnimatedCheck() {
  return (
    <div className="relative w-24 h-24 mx-auto">
      {/* Outer ring pulse */}
      <div className="absolute inset-0 rounded-full bg-emerald-200/50 animate-ping" />
      {/* Inner circle */}
      <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400
        to-green-600 flex items-center justify-center shadow-xl shadow-emerald-500/30
        animate-bounce-once">
        <CheckCircle size={44} className="text-white" />
      </div>
      {/* Sparkle decorations */}
      <div className="absolute -top-2 -right-2 text-amber-400 animate-spin-slow">
        <Sparkles size={20} />
      </div>
      <div className="absolute -bottom-1 -left-2 text-teal-400 animate-spin-slow"
        style={{ animationDelay: '0.5s' }}>
        <Star size={16} />
      </div>
    </div>
  );
}

// ─── Cart Item Card ───────────────────────────────────────────────────────────

function CartItemCard({ r, onRemove, index }) {
  const [removing, setRemoving] = useState(false);

  const handleRemove = () => {
    setRemoving(true);
    setTimeout(() => onRemove(r._id), 300);
  };

  const typeColors = {
    lecture_note: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', icon: '📝' },
    past_paper: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', icon: '📄' },
    slide: { bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-200', icon: '🖥️' },
    other: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200', icon: '📎' },
  };

  const tc = typeColors[r.type] || typeColors.other;

  return (
    <FadeIn delay={index * 80}>
      <div className={`group bg-white rounded-2xl border border-green-100 shadow-sm
        hover:shadow-md transition-all duration-300 overflow-hidden ${
          removing ? 'opacity-0 scale-95 -translate-x-4' : ''
        }`}
        style={{ transition: 'all 0.3s ease-out' }}
      >
        <div className="flex items-center p-5 gap-4">
          {/* Type icon */}
          <div className={`w-12 h-12 rounded-xl ${tc.bg} border ${tc.border}
            flex items-center justify-center text-xl shrink-0`}>
            {tc.icon}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <Link
              to={`/resources/${r._id}`}
              className="font-display font-bold text-green-900 text-sm
                hover:text-teal-700 transition-colors line-clamp-1"
            >
              {r.title}
            </Link>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium
                px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-100">
                <GraduationCap size={10} />
                {r.module}
              </span>
              <span className={`inline-flex items-center gap-1 text-[11px] font-medium
                px-2 py-0.5 rounded-md ${tc.bg} ${tc.text} border ${tc.border}`}>
                {r.type?.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="text-right shrink-0">
            <div className="text-lg font-display font-extrabold text-green-900">
              LKR {r.price?.toLocaleString()}
            </div>
          </div>

          {/* Remove button */}
          <button
            onClick={handleRemove}
            className="w-9 h-9 rounded-xl flex items-center justify-center
              text-green-300 hover:text-rose-500 hover:bg-rose-50
              border border-transparent hover:border-rose-200
              transition-all duration-200 shrink-0"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </FadeIn>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CartPage() {
  const { cart, removeFromCart, clearCart, setUser } = useAuth();
  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [success, setSuccess] = useState(null);
  const [expiryError, setExpiryError] = useState('');
  const [payForm, setPayForm] = useState({
    cardNumber: '', cardName: '', expiry: '', cvv: '', method: 'card'
  });

  const total = cart.reduce((s, r) => s + (r.price || 0), 0);

  // ─── Expiry Date Validation ─────────────────────────────────────────────────
  const validateExpiry = (expiry) => {
    // Check if expiry has full format MM/YY
    if (!expiry || expiry.length < 5) {
      return '';
    }

    const [monthStr, yearStr] = expiry.split('/');
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10);

    // Validate month range (1-12)
    if (month < 1 || month > 12) {
      return 'Invalid month (01-12)';
    }

    // Get current date
    const now = new Date();
    const currentMonth = now.getMonth() + 1; // getMonth() returns 0-11
    const currentYear = now.getFullYear() % 100; // Get last 2 digits (e.g., 2024 -> 24)

    // Check if the card is expired
    if (year < currentYear) {
      return 'Card has expired';
    }

    if (year === currentYear && month < currentMonth) {
      return 'Card has expired';
    }

    return '';
  };

  // ─── Handle Expiry Change ───────────────────────────────────────────────────
  const handleExpiryChange = (e) => {
    const formatted = formatExpiry(e.target.value);
    setPayForm({ ...payForm, expiry: formatted });

    // Only validate when we have complete expiry (MM/YY)
    if (formatted.length === 5) {
      const error = validateExpiry(formatted);
      setExpiryError(error);
    } else {
      setExpiryError('');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();

    // Validate expiry date before submission
    const expiryValidationError = validateExpiry(payForm.expiry);
    if (expiryValidationError) {
      setExpiryError(expiryValidationError);
      toast.error('Please enter a valid expiry date');
      return;
    }

    // Validate expiry format
    if (payForm.expiry.length !== 5) {
      setExpiryError('Please enter expiry date (MM/YY)');
      toast.error('Please enter a valid expiry date');
      return;
    }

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
      const meRes = await axios.get('/api/auth/me');
      setUser(meRes.data.user);
      clearCart();
      toast.success('Payment successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const formatCard = (v) =>
    v.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);

  const formatExpiry = (v) => {
    const clean = v.replace(/\D/g, '');
    if (clean.length >= 2) {
      // Validate month doesn't exceed 12
      let month = clean.slice(0, 2);
      if (parseInt(month, 10) > 12) {
        month = '12';
      }
      if (parseInt(month, 10) === 0 && month.length === 2) {
        month = '01';
      }
      return month + '/' + clean.slice(2, 4);
    }
    return clean;
  };

  // ── Success State ──
  if (success) return (
    <>
      <style>{`
        @keyframes bounce-once {
          0% { transform: scale(0); }
          50% { transform: scale(1.15); }
          70% { transform: scale(0.95); }
          100% { transform: scale(1); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes confetti-fall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100px) rotate(720deg); opacity: 0; }
        }
        .animate-bounce-once { animation: bounce-once 0.6s ease-out; }
        .animate-spin-slow { animation: spin-slow 4s linear infinite; }
      `}</style>

      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <FadeIn>
          <div className="max-w-lg mx-auto text-center space-y-8">
            {/* Animated check */}
            <AnimatedCheck />

            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-green-900">
                Payment Successful!
              </h2>
              <p className="text-green-600 text-lg">
                Your resources are now available to download.
              </p>
            </div>

            {/* Transaction cards */}
            <div className="space-y-3 text-left">
              {success.map((tx, idx) => (
                <FadeIn key={tx._id} delay={idx * 100}>
                  <div className="bg-white rounded-2xl border border-green-100
                    shadow-sm p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center
                          justify-center">
                          <Receipt size={15} className="text-emerald-600" />
                        </div>
                        <span className="text-sm font-semibold text-green-800">
                          Transaction
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold
                        px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700
                        border border-emerald-200">
                        <CheckCircle size={11} /> Completed
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-[10px] text-green-500 font-medium uppercase
                          tracking-wider">
                          Transaction ID
                        </p>
                        <p className="font-mono text-sm text-green-900 font-semibold mt-0.5">
                          {tx.transactionId}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-green-500 font-medium uppercase
                          tracking-wider">
                          Amount
                        </p>
                        <p className="text-lg font-display font-extrabold text-green-900 mt-0.5">
                          LKR {tx.amount?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>

            <FadeIn delay={300}>
              <div className="flex flex-wrap gap-3 justify-center pt-2">
                <Link
                  to="/resources"
                  className="group inline-flex items-center gap-2 px-7 py-3
                    rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600
                    text-white font-semibold shadow-lg shadow-teal-500/25
                    hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                >
                  Browse Resources
                  <ArrowRight size={16}
                    className="group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl
                    bg-white border-2 border-green-200 text-green-700
                    font-semibold hover:border-teal-300 hover:bg-teal-50
                    hover:-translate-y-0.5 transition-all duration-300"
                >
                  My Purchases
                </Link>
              </div>
            </FadeIn>
          </div>
        </FadeIn>
      </div>
    </>
  );

  // ── Empty Cart State ──
  if (cart.length === 0) return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <FadeIn>
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="relative w-24 h-24 mx-auto">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-green-50
              to-teal-50 border-2 border-dashed border-green-200
              flex items-center justify-center">
              <ShoppingCart size={40} className="text-green-300" />
            </div>
            {/* Empty indicator */}
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white
              border-2 border-green-200 flex items-center justify-center">
              <Package size={14} className="text-green-400" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-display font-extrabold text-green-900">
              Your cart is empty
            </h2>
            <p className="text-green-600 text-sm mt-2 max-w-xs mx-auto">
              Add premium resources to your cart to purchase and download them instantly.
            </p>
          </div>

          <Link
            to="/resources"
            className="group inline-flex items-center gap-2 px-8 py-3.5
              rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600
              text-white font-semibold shadow-lg shadow-teal-500/25
              hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            Browse Premium Resources
            <ArrowRight size={16}
              className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </FadeIn>
    </div>
  );

  // ── Cart with Items ──
  return (
    <>
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slideDown 0.3s ease-out; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.3s ease-in-out; }
      `}</style>

      <div className="min-h-screen">

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-green-50/80 to-white
          border-b border-green-100">
          <div className="absolute inset-0 -z-10 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-teal-200/20
            rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-emerald-200/20
            rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
            <FadeIn>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="w-10 h-10 rounded-xl bg-white/70 backdrop-blur border
                    border-green-200 flex items-center justify-center text-green-600
                    hover:bg-teal-50 hover:border-teal-300 transition-all duration-200"
                >
                  <ArrowLeft size={18} />
                </button>
                <div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                    bg-white/70 backdrop-blur border border-teal-200 text-teal-700
                    text-sm font-medium shadow-sm mb-2">
                    <ShoppingCart size={13} />
                    {cart.length} {cart.length === 1 ? 'item' : 'items'}
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-display font-extrabold
                    text-green-900 tracking-tight">
                    Shopping Cart
                  </h1>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>

        {/* ── Main Content ── */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid lg:grid-cols-[1fr,400px] gap-8">

            {/* ── Left: Cart Items ── */}
            <div className="space-y-4">
              {/* Item count header */}
              <FadeIn>
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-green-900 flex items-center gap-2">
                    <Package size={18} className="text-teal-600" />
                    Cart Items
                    <span className="text-sm font-normal text-green-500">
                      ({cart.length})
                    </span>
                  </h2>
                  {cart.length > 1 && (
                    <button
                      onClick={clearCart}
                      className="flex items-center gap-1.5 text-xs font-medium
                        text-rose-500 hover:text-rose-600 bg-rose-50 px-3 py-1.5
                        rounded-lg border border-rose-200 hover:border-rose-300
                        transition-all duration-200"
                    >
                      <Trash2 size={12} /> Clear All
                    </button>
                  )}
                </div>
              </FadeIn>

              {/* Items list */}
              <div className="space-y-3">
                {cart.map((r, i) => (
                  <CartItemCard
                    key={r._id}
                    r={r}
                    onRemove={removeFromCart}
                    index={i}
                  />
                ))}
              </div>

              {/* Order Summary (Mobile) */}
              <FadeIn delay={cart.length * 80 + 100}>
                <div className="lg:hidden bg-white rounded-2xl border border-green-100
                  shadow-sm p-5 space-y-3">
                  <h3 className="font-display font-bold text-green-900 text-sm">
                    Order Summary
                  </h3>
                  <div className="space-y-2">
                    {cart.map(r => (
                      <div key={r._id} className="flex justify-between text-sm">
                        <span className="text-green-600 truncate flex-1 mr-4">
                          {r.title}
                        </span>
                        <span className="text-green-800 font-medium shrink-0">
                          LKR {r.price?.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-green-100 pt-3 flex justify-between">
                    <span className="font-display font-bold text-green-900">Total</span>
                    <span className="text-xl font-display font-extrabold text-green-900">
                      LKR {total.toLocaleString()}
                    </span>
                  </div>
                </div>
              </FadeIn>
            </div>

            {/* ── Right: Payment ── */}
            <div className="lg:sticky lg:top-8 h-fit space-y-4">
              {/* Order Summary (Desktop) */}
              <FadeIn delay={200}>
                <div className="hidden lg:block bg-white rounded-2xl border border-green-100
                  shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-green-50 bg-gradient-to-r
                    from-green-50/50 to-transparent">
                    <h3 className="font-display font-bold text-green-900 flex items-center
                      gap-2 text-sm">
                      <Receipt size={15} className="text-teal-600" />
                      Order Summary
                    </h3>
                  </div>
                  <div className="p-6 space-y-3">
                    {cart.map(r => (
                      <div key={r._id} className="flex justify-between text-sm">
                        <span className="text-green-600 truncate flex-1 mr-4">
                          {r.title}
                        </span>
                        <span className="text-green-800 font-semibold shrink-0">
                          LKR {r.price?.toLocaleString()}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-green-100 pt-3 flex justify-between
                      items-center">
                      <span className="font-display font-bold text-green-900">Total</span>
                      <span className="text-2xl font-display font-extrabold
                        bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text
                        text-transparent">
                        LKR {total.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </FadeIn>

              {/* Payment Form */}
              <FadeIn delay={300}>
                <div className="bg-white rounded-2xl border border-green-100 shadow-sm
                  overflow-hidden hover:shadow-md transition-shadow duration-300">
                  <div className="px-6 py-4 border-b border-green-50 bg-gradient-to-r
                    from-teal-50/50 to-transparent">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500
                        to-emerald-600 flex items-center justify-center shadow-md
                        shadow-teal-500/20">
                        <CreditCard size={16} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-green-900 text-sm">
                          Payment Details
                        </h2>
                        <p className="text-green-500 text-xs">
                          Enter your card information
                        </p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleCheckout} className="p-6 space-y-4">
                    {/* Card Number */}
                    <div>
                      <label className="flex items-center gap-1.5 text-green-800 text-xs
                        font-semibold mb-2">
                        <CreditCard size={12} className="text-green-500" />
                        Card Number
                      </label>
                      <div className="relative">
                        <input
                          className="w-full py-3 px-4 text-sm rounded-xl border-2
                            border-green-200 bg-green-50/30 text-green-800
                            placeholder-green-400 font-mono tracking-wider
                            focus:border-teal-400 focus:bg-white focus:outline-none
                            focus:ring-4 focus:ring-teal-500/10 transition-all duration-200"
                          placeholder="1234 5678 9012 3456"
                          required
                          value={payForm.cardNumber}
                          onChange={e => setPayForm({
                            ...payForm,
                            cardNumber: formatCard(e.target.value)
                          })}
                        />
                        <Lock size={14}
                          className="absolute right-4 top-1/2 -translate-y-1/2
                            text-green-300" />
                      </div>
                    </div>

                    {/* Cardholder Name */}
                    <div>
                      <label className="block text-green-800 text-xs font-semibold mb-2">
                        Cardholder Name
                      </label>
                      <input
                        className="w-full py-3 px-4 text-sm rounded-xl border-2
                          border-green-200 bg-green-50/30 text-green-800
                          placeholder-green-400 focus:border-teal-400 focus:bg-white
                          focus:outline-none focus:ring-4 focus:ring-teal-500/10
                          transition-all duration-200"
                        placeholder="John Smith"
                        required
                        value={payForm.cardName}
                        onChange={e => setPayForm({
                          ...payForm,
                          cardName: e.target.value
                        })}
                      />
                    </div>

                    {/* Expiry + CVV */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-green-800 text-xs font-semibold mb-2">
                          Expiry Date
                        </label>
                        <div className="relative">
                          <input
                            className={`w-full py-3 px-4 text-sm rounded-xl border-2
                              ${expiryError 
                                ? 'border-rose-300 bg-rose-50/30 focus:border-rose-400 focus:ring-rose-500/10' 
                                : 'border-green-200 bg-green-50/30 focus:border-teal-400 focus:ring-teal-500/10'
                              }
                              text-green-800 placeholder-green-400 font-mono
                              focus:bg-white focus:outline-none focus:ring-4
                              transition-all duration-200
                              ${expiryError ? 'animate-shake' : ''}`}
                            placeholder="MM/YY"
                            required
                            maxLength={5}
                            value={payForm.expiry}
                            onChange={handleExpiryChange}
                          />
                          {expiryError && (
                            <AlertCircle 
                              size={14} 
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-500" 
                            />
                          )}
                        </div>
                        {/* Error message */}
                        {expiryError && (
                          <div className="flex items-center gap-1.5 mt-1.5 text-rose-600">
                            <AlertTriangle size={11} />
                            <span className="text-[11px] font-medium">{expiryError}</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="flex items-center gap-1 text-green-800 text-xs
                          font-semibold mb-2">
                          CVV
                          <Lock size={10} className="text-green-400" />
                        </label>
                        <input
                          className="w-full py-3 px-4 text-sm rounded-xl border-2
                            border-green-200 bg-green-50/30 text-green-800
                            placeholder-green-400 font-mono focus:border-teal-400
                            focus:bg-white focus:outline-none focus:ring-4
                            focus:ring-teal-500/10 transition-all duration-200"
                          placeholder="•••"
                          required
                          maxLength={4}
                          type="password"
                          value={payForm.cvv}
                          onChange={e => setPayForm({
                            ...payForm,
                            cvv: e.target.value.replace(/\D/g, '')
                          })}
                        />
                      </div>
                    </div>

                    {/* Security badges */}
                    <div className="flex items-center gap-3 py-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-medium
                        text-green-500">
                        <ShieldCheck size={12} className="text-emerald-500" />
                        SSL Secured
                      </div>
                      <div className="w-px h-3 bg-green-200" />
                      <div className="flex items-center gap-1.5 text-[10px] font-medium
                        text-green-500">
                        <Lock size={11} className="text-green-400" />
                        Encrypted
                      </div>
                      <div className="w-px h-3 bg-green-200" />
                      <div className="flex items-center gap-1.5 text-[10px] font-medium
                        text-green-500">
                        <CheckCircle size={11} className="text-teal-500" />
                        Safe
                      </div>
                    </div>

                    {/* Demo notice */}
                    <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl
                      bg-amber-50 border border-amber-200">
                      <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-700 leading-relaxed">
                        This is a <strong>simulated payment</strong> system for
                        demonstration purposes. No real charges will be made.
                      </p>
                    </div>

                    {/* Submit button */}
                    <button
                      type="submit"
                      disabled={paying || !!expiryError}
                      className={`group relative w-full py-4 rounded-xl text-base
                        font-bold flex items-center justify-center gap-3
                        transition-all duration-300 overflow-hidden ${
                          paying || expiryError
                            ? 'bg-green-200 text-green-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-500/25 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5'
                        }`}
                    >
                      {/* Shimmer */}
                      {!paying && !expiryError && (
                        <div className="absolute inset-0"
                          style={{
                            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                            backgroundSize: '200% 100%',
                            animation: 'shimmer 3s infinite',
                          }}
                        />
                      )}
                      {paying ? (
                        <>
                          <Loader size={20} className="animate-spin" />
                          Processing Payment...
                        </>
                      ) : (
                        <>
                          <Wallet size={18} />
                          Pay LKR {total.toLocaleString()}
                          <ArrowRight size={16}
                            className="group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </FadeIn>

              {/* Trust footer */}
              <FadeIn delay={400}>
                <div className="flex items-start gap-3 px-5 py-4 rounded-xl
                  bg-emerald-50/50 border border-emerald-200">
                  <Gift size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-800">
                      Instant Access
                    </p>
                    <p className="text-[11px] text-emerald-600 mt-0.5">
                      Resources will be available for download immediately
                      after successful payment.
                    </p>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 100% 0; }
        }
      `}</style>
    </>
  );
}