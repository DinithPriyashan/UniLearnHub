import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Upload, Tag, X, FileText, Sparkles, ArrowRight,
  CheckCircle, GraduationCap,
  ChevronDown, Lock, Zap, File, Image,
  Star, Shield, Info, Loader
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const faculties = [
  'Computing', 'Engineering', 'Science', 'Business',
  'Medicine', 'Law', 'Arts & Humanities', 'Education'
];

const FILE_ICONS = {
  'application/pdf': { icon: FileText, color: 'text-rose-500', bg: 'bg-rose-50' },
  'application/msword': { icon: File, color: 'text-blue-500', bg: 'bg-blue-50' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon: File, color: 'text-blue-500', bg: 'bg-blue-50' },
  'application/vnd.ms-powerpoint': { icon: File, color: 'text-orange-500', bg: 'bg-orange-50' },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': { icon: File, color: 'text-orange-500', bg: 'bg-orange-50' },
  'image/jpeg': { icon: Image, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  'image/png': { icon: Image, color: 'text-emerald-500', bg: 'bg-emerald-50' },
};

const TYPE_OPTIONS = [
  { value: 'lecture_note', label: 'Lecture Note', icon: '📝', desc: 'Class notes & summaries', gradient: 'from-emerald-500 to-green-600', bg: 'bg-emerald-50', border: 'border-emerald-200', ring: 'ring-emerald-400' },
  { value: 'past_paper', label: 'Past Paper', icon: '📄', desc: 'Previous exam papers', gradient: 'from-amber-500 to-orange-600', bg: 'bg-amber-50', border: 'border-amber-200', ring: 'ring-amber-400' },
  { value: 'slide', label: 'Slide', icon: '🖥️', desc: 'Presentation slides', gradient: 'from-cyan-500 to-teal-600', bg: 'bg-cyan-50', border: 'border-cyan-200', ring: 'ring-cyan-400' },
  { value: 'other', label: 'Other', icon: '📎', desc: 'Other study materials', gradient: 'from-rose-500 to-pink-600', bg: 'bg-rose-50', border: 'border-rose-200', ring: 'ring-rose-400' },
];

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
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Progress Steps ───────────────────────────────────────────────────────────

function StepIndicator({ currentStep, steps }) {
  return (
    <div className="flex items-center justify-between relative">
      <div className="absolute top-5 left-8 right-8 h-0.5 bg-green-100">
        <div
          className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-500 rounded-full"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />
      </div>
      {steps.map((step, idx) => (
        <div key={step.label} className="relative flex flex-col items-center gap-2 z-10">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center
            text-sm font-bold transition-all duration-300 ${idx + 1 <= currentStep
              ? 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-500/25'
              : 'bg-white border-2 border-green-200 text-green-400'
            }`}>
            {idx + 1 < currentStep
              ? <CheckCircle size={18} />
              : <step.icon size={16} />}
          </div>
          <span className={`text-xs font-medium hidden sm:block ${idx + 1 <= currentStep ? 'text-teal-700' : 'text-green-400'
            }`}>
            {step.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function UploadPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState([]);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: '', description: '', type: 'lecture_note', faculty: '', year: '1',
    semester: '1', module: '', isPremium: false, price: '', tags: [],
  });

  const getStep = () => {
    if (!form.title || !form.type) return 1;
    if (!form.faculty || !form.module) return 2;
    if (!file) return 3;
    return 4;
  };

  const steps = [
    { label: 'Details', icon: FileText },
    { label: 'Module', icon: GraduationCap },
    { label: 'File', icon: Upload },
    { label: 'Review', icon: CheckCircle },
  ];

  const fetchTags = async () => {
    if (!form.title && !form.module) return;
    try {
      const res = await axios.post('/api/resources/suggest-tags', {
        title: form.title, module: form.module, description: form.description
      });
      setSuggestedTags(res.data.tags || []);
    } catch {
      // Silently fail - tags are optional
    }
  };

  const addTag = (tag) => {
    if (!form.tags.includes(tag)) {
      setForm(f => ({ ...f, tags: [...f.tags, tag] }));
    }
  };

  const removeTag = (tag) => {
    setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }));
  };

  // ── Drag & Drop ──
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  };

  // FIX: Remove file without opening picker
  const handleRemoveFile = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'tags' && k !== 'isPremium') data.append(k, v);
      });
      data.append('isPremium', form.isPremium);
      data.append('file', file);
      // FIX: Send tags to backend
      form.tags.forEach(t => data.append('moduleTags', t));
      await axios.post('/api/resources', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Resource uploaded! Pending admin approval.');
      navigate('/resources');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const fileInfo = file
    ? FILE_ICONS[file.type] || { icon: File, color: 'text-green-500', bg: 'bg-green-50' }
    : null;
  const FileIcon = fileInfo?.icon;

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeScale {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float 7s ease-in-out 1s infinite; }
        .animate-slide-down { animation: slideDown 0.3s ease-out; }
        .animate-fade-scale { animation: fadeScale 0.3s ease-out; }
      `}</style>

      <div className="min-h-screen">

        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden bg-gradient-to-b from-green-50/80 to-white border-b border-green-100">
          <div className="absolute inset-0 -z-10 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-teal-200/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-emerald-200/20 rounded-full blur-3xl pointer-events-none" />

          {/* Floating cards */}
          <div className="absolute top-8 right-[10%] hidden lg:block animate-float">
            <div className="bg-white/70 backdrop-blur rounded-xl shadow-lg shadow-green-900/5 border border-green-100 px-4 py-2 flex items-center gap-2">
              <Shield size={16} className="text-emerald-500" />
              <span className="text-xs font-medium text-green-700">Community Verified</span>
            </div>
          </div>
          <div className="absolute bottom-12 right-[15%] hidden lg:block animate-float-delayed">
            <div className="bg-white/70 backdrop-blur rounded-xl shadow-lg shadow-green-900/5 border border-green-100 px-4 py-2 flex items-center gap-2">
              <Star size={16} className="text-amber-500" />
              <span className="text-xs font-medium text-green-700">Earn Points</span>
            </div>
          </div>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <FadeIn>
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/70 backdrop-blur border border-teal-200 text-teal-700 text-sm font-medium shadow-sm">
                  <Sparkles size={14} className="text-amber-500" />
                  Share Knowledge
                </div>
                <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-green-900 tracking-tight">
                  Upload Resource
                </h1>
                <p className="text-green-600 text-base sm:text-lg max-w-md mx-auto">
                  Share notes, past papers or slides with the community and earn contribution points
                </p>
              </div>
            </FadeIn>
          </div>
        </div>

        {/* ── Main Form ── */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-4 pb-16">

          {/* Progress Steps */}
          <FadeIn delay={100}>
            <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6 mb-6">
              <StepIndicator currentStep={getStep()} steps={steps} />
            </div>
          </FadeIn>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* ── Section 1: Basic Details ── */}
            <FadeIn delay={150}>
              <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
                <div className="px-7 py-5 border-b border-green-50 bg-gradient-to-r from-green-50/50 to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center shadow-md shadow-teal-500/20">
                      <FileText size={18} className="text-white" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-green-900">Resource Details</h2>
                      <p className="text-green-500 text-xs mt-0.5">Basic information about your resource</p>
                    </div>
                  </div>
                </div>

                <div className="p-7 space-y-5">
                  {/* Title */}
                  <div>
                    <label className="flex items-center gap-1.5 text-green-800 text-sm font-semibold mb-2">
                      Title <span className="text-rose-400">*</span>
                    </label>
                    <input
                      className="w-full py-3 px-4 text-sm rounded-xl border-2 border-green-200 bg-green-50/30 text-green-800 placeholder-green-400 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all duration-200"
                      placeholder="e.g. CS3012 Algorithm Design Past Paper 2023"
                      required
                      value={form.title}
                      onChange={e => setForm({ ...form, title: e.target.value })}
                      onBlur={fetchTags}
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="flex items-center gap-1.5 text-green-800 text-sm font-semibold mb-2">
                      Description
                      <span className="text-green-400 text-xs font-normal">(optional)</span>
                    </label>
                    <textarea
                      className="w-full py-3 px-4 text-sm rounded-xl border-2 border-green-200 bg-green-50/30 text-green-800 placeholder-green-400 h-28 resize-none focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all duration-200"
                      placeholder="Brief description of the resource content..."
                      value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })}
                    />
                  </div>

                  {/* Type Selection Cards */}
                  <div>
                    <label className="flex items-center gap-1.5 text-green-800 text-sm font-semibold mb-3">
                      Resource Type <span className="text-rose-400">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {TYPE_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setForm({ ...form, type: opt.value })}
                          className={`relative p-4 rounded-xl border-2 text-center transition-all duration-300 ${form.type === opt.value
                            ? `${opt.border} ${opt.bg} ring-2 ${opt.ring}/30 shadow-sm`
                            : 'border-green-200 bg-white hover:border-green-300 hover:bg-green-50/50'
                            }`}
                        >
                          <span className="text-2xl block mb-2">{opt.icon}</span>
                          <span className={`text-sm font-semibold block ${form.type === opt.value ? 'text-green-900' : 'text-green-700'}`}>
                            {opt.label}
                          </span>
                          <span className="text-[10px] text-green-500 mt-0.5 block">{opt.desc}</span>
                          {form.type === opt.value && (
                            <div className="absolute -top-1.5 -right-1.5">
                              <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${opt.gradient} flex items-center justify-center shadow-sm`}>
                                <CheckCircle size={12} className="text-white" />
                              </div>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* ── Section 2: Module Info ── */}
            <FadeIn delay={200}>
              <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
                <div className="px-7 py-5 border-b border-green-50 bg-gradient-to-r from-emerald-50/50 to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-md shadow-emerald-500/20">
                      <GraduationCap size={18} className="text-white" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-green-900">Module Information</h2>
                      <p className="text-green-500 text-xs mt-0.5">Help students find your resource easily</p>
                    </div>
                  </div>
                </div>

                <div className="p-7 space-y-5">
                  {/* Faculty */}
                  <div>
                    <label className="flex items-center gap-1.5 text-green-800 text-sm font-semibold mb-2">
                      Faculty <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <select
                        className="w-full py-3 px-4 text-sm rounded-xl border-2 border-green-200 bg-green-50/30 text-green-800 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all duration-200 appearance-none cursor-pointer"
                        value={form.faculty}
                        onChange={e => setForm({ ...form, faculty: e.target.value })}
                        required
                      >
                        <option value="">Select Faculty</option>
                        {faculties.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-green-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Year, Semester, Module */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-green-800 text-sm font-semibold mb-2">Year</label>
                      <div className="relative">
                        <select
                          className="w-full py-3 px-4 text-sm rounded-xl border-2 border-green-200 bg-green-50/30 text-green-800 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all duration-200 appearance-none cursor-pointer"
                          value={form.year}
                          onChange={e => setForm({ ...form, year: e.target.value })}
                        >
                          {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </select>
                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-green-800 text-sm font-semibold mb-2">Semester</label>
                      <div className="relative">
                        <select
                          className="w-full py-3 px-4 text-sm rounded-xl border-2 border-green-200 bg-green-50/30 text-green-800 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all duration-200 appearance-none cursor-pointer"
                          value={form.semester}
                          onChange={e => setForm({ ...form, semester: e.target.value })}
                        >
                          <option value="1">Sem 1</option>
                          <option value="2">Sem 2</option>
                        </select>
                        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-1 text-green-800 text-sm font-semibold mb-2">
                        Module <span className="text-rose-400">*</span>
                      </label>
                      <input
                        className="w-full py-3 px-4 text-sm rounded-xl border-2 border-green-200 bg-green-50/30 text-green-800 placeholder-green-400 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all duration-200"
                        placeholder="CS3012"
                        required
                        value={form.module}
                        onChange={e => setForm({ ...form, module: e.target.value })}
                        onBlur={fetchTags}
                      />
                    </div>
                  </div>

                  {/* Smart Tags */}
                  <div>
                    <label className="flex items-center gap-2 text-green-800 text-sm font-semibold mb-2">
                      <div className="w-5 h-5 rounded-md bg-teal-50 flex items-center justify-center">
                        <Tag size={11} className="text-teal-600" />
                      </div>
                      Module Tags
                      <span className="text-green-400 text-xs font-normal">(optional)</span>
                    </label>

                    {form.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {form.tags.map(t => (
                          <span key={t} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 animate-fade-scale">
                            #{t}
                            <button type="button" onClick={() => removeTag(t)} className="text-teal-400 hover:text-rose-500 transition-colors">
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {suggestedTags.length > 0 && (
                      <div className="p-4 bg-gradient-to-br from-green-50/80 to-emerald-50/50 border border-green-200 rounded-xl space-y-3">
                        <div className="flex items-center gap-2">
                          <Zap size={13} className="text-amber-500" />
                          <p className="text-xs font-semibold text-green-700">AI Suggested Tags</p>
                          <span className="text-[10px] text-green-500">(click to add)</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {suggestedTags.filter(t => !form.tags.includes(t)).map(t => (
                            <button key={t} type="button" onClick={() => addTag(t)}
                              className="group text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-green-200 text-green-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 cursor-pointer transition-all duration-200 flex items-center gap-1">
                              <span className="text-green-400 group-hover:text-teal-500 transition-colors">+</span>
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {suggestedTags.length === 0 && (form.title || form.module) && (
                      <button type="button" onClick={fetchTags}
                        className="flex items-center gap-2 text-xs text-teal-600 hover:text-teal-700 font-medium mt-1 transition-colors">
                        <Sparkles size={12} />
                        Get AI tag suggestions
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* ── Section 3: Premium Toggle ── */}
            <FadeIn delay={250}>
              <div className={`rounded-2xl border-2 overflow-hidden transition-all duration-300 ${form.isPremium
                ? 'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50/50 shadow-md shadow-amber-500/10'
                : 'border-green-100 bg-white shadow-sm hover:shadow-md'
                }`}>
                <div className="p-7 space-y-4">
                  {/* FIX: Removed <label> wrapper, use onClick on toggle only */}
                  <div className="flex items-center gap-4">
                    {/* Custom toggle - single onClick handler */}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, isPremium: !form.isPremium })}
                      className={`relative w-12 h-7 rounded-full transition-all duration-300 shrink-0 ${form.isPremium
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 shadow-inner'
                        : 'bg-green-200'
                        }`}
                    >
                      <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${form.isPremium ? 'left-6' : 'left-1'
                        }`} />
                    </button>

                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${form.isPremium
                        ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-md shadow-amber-500/20'
                        : 'bg-green-50 border border-green-200'
                        }`}>
                        <Lock size={16} className={form.isPremium ? 'text-white' : 'text-green-400'} />
                      </div>
                      <div>
                        <span className="font-display font-bold text-green-900 block">Premium Resource</span>
                        <span className="text-xs text-green-500">Set a price for your resource</span>
                      </div>
                    </div>
                  </div>

                  {form.isPremium && (
                    <div className="pl-16 space-y-3 animate-slide-down">
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-100/50 border border-amber-200">
                        <Info size={13} className="text-amber-600 shrink-0" />
                        <p className="text-xs text-amber-700">
                          Students will need to purchase this resource to download it.
                        </p>
                      </div>
                      <div>
                        <label className="block text-amber-700 text-sm font-semibold mb-2">Price (LKR)</label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500 font-semibold text-sm">LKR</span>
                          <input
                            type="number"
                            className="w-full py-3 pl-14 pr-4 text-sm rounded-xl border-2 border-amber-200 bg-white text-green-800 placeholder-amber-400 focus:border-amber-400 focus:outline-none focus:ring-4 focus:ring-amber-500/10 transition-all duration-200"
                            placeholder="e.g. 500"
                            min="0"
                            value={form.price}
                            onChange={e => setForm({ ...form, price: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </FadeIn>

            {/* ── Section 4: File Upload ── */}
            <FadeIn delay={300}>
              <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
                <div className="px-7 py-5 border-b border-green-50 bg-gradient-to-r from-cyan-50/50 to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
                      <Upload size={18} className="text-white" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-green-900">Upload File</h2>
                      <p className="text-green-500 text-xs mt-0.5">PDF, DOC, DOCX, PPT, PPTX, JPG, PNG (max 50MB)</p>
                    </div>
                  </div>
                </div>

                <div className="p-7">
                  {/* FIX: Use div instead of label for drag area, trigger input manually */}
                  <div
                    className={`rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all duration-300 relative ${dragActive
                      ? 'border-teal-400 bg-teal-50/50 scale-[1.01]'
                      : file
                        ? 'border-emerald-300 bg-emerald-50/30'
                        : 'border-green-300 hover:border-teal-400 hover:bg-green-50/50'
                      }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => !file && fileInputRef.current?.click()}
                  >
                    {file ? (
                      <div className="space-y-3">
                        <div className={`w-16 h-16 mx-auto rounded-2xl ${fileInfo.bg} flex items-center justify-center`}>
                          <FileIcon size={28} className={fileInfo.color} />
                        </div>
                        <div>
                          <p className="font-display font-bold text-green-900">{file.name}</p>
                          <p className="text-green-500 text-sm mt-1">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        {/* FIX: stopPropagation prevents opening file picker */}
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-500 hover:text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 transition-colors"
                        >
                          <X size={12} /> Remove file
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200 border-dashed flex items-center justify-center group-hover:border-teal-300 transition-all duration-300">
                          <Upload size={28} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-green-700 font-semibold">
                            <span className="text-teal-600">Click to upload</span> or drag &amp; drop
                          </p>
                          <p className="text-green-400 text-sm mt-1.5">
                            Supports PDF, DOC, DOCX, PPT, PPTX, JPG, PNG
                          </p>
                          <p className="text-green-300 text-xs mt-1">Maximum file size: 50MB</p>
                        </div>
                      </div>
                    )}

                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={e => { if (e.target.files[0]) setFile(e.target.files[0]); }}
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
                    />
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* ── Submit ── */}
            <FadeIn delay={350}>
              <div className="space-y-4">
                <div className="flex items-start gap-3 px-5 py-4 rounded-xl bg-teal-50/50 border border-teal-200">
                  <Shield size={18} className="text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-teal-800">Quality Assurance</p>
                    <p className="text-xs text-teal-600 mt-0.5">
                      Your resource will be reviewed by our admin team before being published.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`group relative w-full py-4 rounded-xl text-base font-bold flex items-center justify-center gap-3 transition-all duration-300 overflow-hidden ${loading
                    ? 'bg-green-200 text-green-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-500/25 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5'
                    }`}
                >
                  {/* Shimmer effect */}
                  {!loading && (
                    <div className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 3s infinite',
                      }}
                    />
                  )}
                  {loading ? (
                    <>
                      <Loader size={20} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      Upload Resource
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </FadeIn>
          </form>
        </div>
      </div>
    </>
  );
}