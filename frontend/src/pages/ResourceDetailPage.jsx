import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Download, Shield, ShoppingCart, AlertTriangle, History, TrendingUp, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#0d9488', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const TrustBar = ({ score }) => (
  <div className="h-2 rounded-full bg-green-100 overflow-hidden">
    <div
      className="h-full rounded-full transition-all duration-500"
      style={{
        width: `${score}%`,
        background: score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444',
      }}
    />
  </div>
);

export default function ResourceDetailPage() {
  const { id } = useParams();
  const { user, cart, addToCart } = useAuth();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [showVersions, setShowVersions] = useState(false);

  useEffect(() => {
    axios
      .get(`/api/resources/${id}`)
      .then((res) => {
        setResource(res.data.resource);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    if (!user) {
      toast.error('Please login to download');
      return;
    }

    setDownloading(true);
    try {
      const res = await axios.post(`/api/resources/${id}/download`);
      toast.success('Download started');
      window.open(res.data.fileUrl, '_blank');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Purchase required');
    } finally {
      setDownloading(false);
    }
  };

  const handleRate = async () => {
    if (!user) {
      toast.error('Please login to rate');
      return;
    }

    try {
      const res = await axios.post(`/api/resources/${id}/rate`, {
        rating: userRating,
        comment: ratingComment,
      });

      setResource((p) => ({
        ...p,
        avgRating: res.data.avgRating,
        trustScore: res.data.trustScore,
      }));

      toast.success('Rating submitted!');
    } catch {
      toast.error('Failed to submit rating');
    }
  };

  const handleReport = async () => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    const reason = prompt('Reason for report:');
    if (!reason) return;

    await axios.post(`/api/resources/${id}/report`, { reason });
    toast.success('Report submitted');
  };

  const loadAnalysis = async () => {
    try {
      const res = await axios.get(`/api/analytics/exam-pattern/${id}`);
      setAnalysis(res.data.analysis);
    } catch {
      toast.error('Failed to load analysis');
    }
  };

  const isPurchased =
    resource?.isPremium &&
    user?.purchasedResources?.some((p) => (p._id || p) === id);

  const canDownload = !resource?.isPremium || isPurchased;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="card h-64 animate-pulse" />
      </div>
    );
  }

  if (!resource) {
    return <div className="text-center py-20 text-green-600">Resource not found</div>;
  }

  const ttStyle = {
    background: '#fff',
    border: '1px solid #d1fae5',
    color: '#065f46',
    fontSize: 12,
    borderRadius: 8,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header card */}
      <div className="card p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex gap-2 flex-wrap">
              <span className="badge bg-teal-50 text-teal-700">
                {resource.type?.replace('_', ' ')}
              </span>

              {resource.isVerified && (
                <span className="badge bg-emerald-50 text-emerald-700 flex items-center gap-1">
                  <Shield size={10} /> Verified
                </span>
              )}

              {resource.isPremium && (
                <span className="badge bg-amber-50 text-amber-700">
                  Premium · LKR {resource.price}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-display font-bold text-green-900">
              {resource.title}
            </h1>
            <p className="text-green-600 text-sm">{resource.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[
            { label: 'Faculty', val: resource.faculty },
            { label: 'Module', val: resource.module },
            { label: 'Year/Sem', val: `Year ${resource.year}, Sem ${resource.semester}` },
            { label: 'Uploader', val: resource.uploader?.name },
          ].map(({ label, val }) => (
            <div key={label}>
              <div className="text-green-500 text-xs">{label}</div>
              <div className="text-green-900 font-medium mt-0.5">{val || '—'}</div>
            </div>
          ))}
        </div>

        {/* Trust bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-green-600">Trust Score</span>
            <span className="font-medium text-green-900">{resource.trustScore}/100</span>
          </div>
          <TrustBar score={resource.trustScore} />
        </div>

        {/* Stats */}
        <div className="flex gap-6 text-sm text-green-600">
          <span className="flex items-center gap-1">
            <Download size={13} /> {resource.downloads} downloads
          </span>
          <span>
            {'★'.repeat(Math.round(resource.avgRating || 0))}{' '}
            {resource.avgRating?.toFixed(1) || 0} ({resource.ratings?.length || 0})
          </span>
          <span>v{resource.currentVersion}</span>
        </div>

        {resource.moduleTags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {resource.moduleTags.map((t) => (
              <span
                key={t}
                className="badge bg-green-50 text-green-700 border border-green-200"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          {canDownload ? (
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn-primary flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Download size={15} />
              {downloading ? 'Downloading...' : 'Download'}
            </button>
          ) : (
            <button
              onClick={() => {
                addToCart(resource);
                toast.success('Added to cart!');
              }}
              className="btn-primary flex items-center gap-2"
              disabled={cart.some((c) => c._id === resource._id)}
            >
              <ShoppingCart size={15} />
              {cart.some((c) => c._id === resource._id)
                ? 'In Cart'
                : `Add to Cart · LKR ${resource.price}`}
            </button>
          )}

          {resource.type === 'past_paper' && (
            <button onClick={loadAnalysis} className="btn-secondary flex items-center gap-2">
              <TrendingUp size={15} /> Exam Pattern Analysis
            </button>
          )}

          <button
            onClick={() => setShowVersions(!showVersions)}
            className="btn-secondary flex items-center gap-2"
          >
            <History size={15} /> Version History ({resource.versions?.length || 1})
          </button>

          <button
            onClick={handleReport}
            className="text-rose-500 hover:text-rose-600 text-sm flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-rose-50 transition-all"
          >
            <AlertTriangle size={13} /> Report
          </button>
        </div>
      </div>

      {/* Version History */}
      {showVersions && resource.versions?.length > 0 && (
        <div className="card p-5 space-y-3">
          <h3 className="font-display font-semibold text-green-900">Version History</h3>
          <div className="space-y-2">
            {resource.versions.map((v) => (
              <div
                key={v.version}
                className="flex items-center justify-between p-3 bg-green-50 rounded-xl text-sm"
              >
                <div>
                  <span className="font-medium text-green-800">v{v.version}</span>
                  {v.note && <span className="text-green-600 ml-2">{v.note}</span>}
                </div>
                <span className="text-green-500">
                  {new Date(v.uploadedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Exam Pattern Analysis */}
      {analysis && (
        <div className="card p-5 space-y-4">
          <h3 className="font-display font-semibold text-green-900 flex items-center gap-2">
            <BarChart2 size={18} /> Exam Pattern Analysis
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-green-600 text-sm mb-3">Frequent Topics</h4>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={analysis.frequentTopics} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="topic"
                    width={130}
                    tick={{ fill: '#065f46', fontSize: 11 }}
                  />
                  <Tooltip contentStyle={ttStyle} />
                  <Bar dataKey="frequency" fill="#0d9488" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-green-600 text-sm mb-3">Question Formats</h4>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={analysis.questionFormats}
                    dataKey="count"
                    nameKey="format"
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    label={({ format, percent }) =>
                      `${format} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {analysis.questionFormats.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={ttStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Rate */}
      {user && (
        <div className="card p-5 space-y-4">
          <h3 className="font-display font-semibold text-green-900">Rate this Resource</h3>

          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setUserRating(s)}
                className={`text-2xl transition-all ${
                  s <= userRating
                    ? 'text-amber-400'
                    : 'text-green-200 hover:text-amber-300'
                }`}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            className="input h-24 resize-none"
            placeholder="Optional comment..."
            value={ratingComment}
            onChange={(e) => setRatingComment(e.target.value)}
          />

          <button
            onClick={handleRate}
            disabled={!userRating}
            className="btn-primary py-2"
          >
            Submit Rating
          </button>
        </div>
      )}

      {/* Reviews */}
      {resource.ratings?.length > 0 && (
        <div className="card p-5 space-y-3">
          <h3 className="font-display font-semibold text-green-900">
            Reviews ({resource.ratings.length})
          </h3>

          {resource.ratings.slice(0, 5).map((r, i) => (
            <div key={i} className="p-3 bg-green-50 rounded-xl text-sm">
              <span className="text-amber-400">
                {'★'.repeat(r.rating)}
                {'☆'.repeat(5 - r.rating)}
              </span>
              {r.comment && <p className="text-green-700 mt-1">{r.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}