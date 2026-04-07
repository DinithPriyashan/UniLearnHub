import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Upload, Tag, X, FileText, Sparkles, ArrowRight,
  CheckCircle, GraduationCap,
  ChevronDown, Lock, Zap, File, Image,
  Star, Shield, Info, Loader, Crown, Rocket,
  BookOpen, Heart, Award, TrendingUp
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const faculties = [
  'Computing', 'Engineering', 'Science', 'Business',
  'Medicine', 'Law', 'Arts & Humanities', 'Education'
];

const FILE_ICONS = {
  'application/pdf': { icon: FileText, color: 'text-rose-500', bg: 'bg-rose-50', gradient: 'from-rose-500 to-pink-600' },
  'application/msword': { icon: File, color: 'text-violet-500', bg: 'bg-violet-50', gradient: 'from-violet-500 to-purple-600' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { icon: File, color: 'text-violet-500', bg: 'bg-violet-50', gradient: 'from-violet-500 to-purple-600' },
  'application/vnd.ms-powerpoint': { icon: File, color: 'text-fuchsia-500', bg: 'bg-fuchsia-50', gradient: 'from-fuchsia-500 to-pink-600' },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': { icon: File, color: 'text-fuchsia-500', bg: 'bg-fuchsia-50', gradient: 'from-fuchsia-500 to-pink-600' },
  'image/jpeg': { icon: Image, color: 'text-pink-500', bg: 'bg-pink-50', gradient: 'from-pink-500 to-rose-600' },
  'image/png': { icon: Image, color: 'text-pink-500', bg: 'bg-pink-50', gradient: 'from-pink-500 to-rose-600' },
};

const TYPE_OPTIONS = [
  { value: 'lecture_note', label: 'Lecture Note', icon: '📝', desc: 'Class notes & summaries', gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', border: 'border-violet-200', ring: 'ring-violet-400', shadow: 'shadow-violet-500/20' },
  { value: 'past_paper', label: 'Past Paper', icon: '📄', desc: 'Previous exam papers', gradient: 'from-fuchsia-500 to-pink-600', bg: 'bg-fuchsia-50', border: 'border-fuchsia-200', ring: 'ring-fuchsia-400', shadow: 'shadow-fuchsia-500/20' },
  { value: 'slide', label: 'Slide', icon: '🖥️', desc: 'Presentation slides', gradient: 'from-pink-500 to-rose-600', bg: 'bg-pink-50', border: 'border-pink-200', ring: 'ring-pink-400', shadow: 'shadow-pink-500/20' },
  { value: 'other', label: 'Other', icon: '📎', desc: 'Other study materials', gradient: 'from-purple-500 to-indigo-600', bg: 'bg-purple-50', border: 'border-purple-200', ring: 'ring-purple-400', shadow: 'shadow-purple-500/20' },
];

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e) => {
      setPosition({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  return position;
}

// ─── Animation Components ─────────────────────────────────────────────────────

function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  const directionStyles = {
    up: isVisible ? 'translate-y-0' : 'translate-y-8',
    down: isVisible ? 'translate-y-0' : '-translate-y-8',
    left: isVisible ? 'translate-x-0' : 'translate-x-8',
    right: isVisible ? 'translate-x-0' : '-translate-x-8',
    scale: isVisible ? 'scale-100' : 'scale-95',
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      } ${directionStyles[direction]} ${className}`}
    >
      {children}
    </div>
  );
}

function TiltCard({ children, className = '', intensity = 8 }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * intensity;
    const rotateY = (x - 0.5) * intensity;
    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`);
    setGlare({ x: x * 100, y: y * 100, opacity: 0.1 });
  }, [intensity]);

  const handleMouseLeave = useCallback(() => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    setGlare({ x: 50, y: 50, opacity: 0 });
  }, []);

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-all duration-300 ease-out ${className}`}
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      {children}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 50%)`,
        }}
      />
    </div>
  );
}

function MagneticButton({ children, className = '', onClick, disabled, type = 'button', ...props }) {
  const buttonRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!buttonRef.current || disabled) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x: x * 0.15, y: y * 0.15 });
  };

  const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

  return (
    <button
      ref={buttonRef}
      type={type}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
        transition: 'transform 0.2s cubic-bezier(0.33, 1, 0.68, 1)',
      }}
      {...props}
    >
      {children}
    </button>
  );
}

function GradientOrbs() {
  const mousePos = useMousePosition();
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      <div 
        className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-20%',
          left: '-10%',
          transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div 
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          top: '50%',
          right: '-15%',
          transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div 
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(139,92,246,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          left: '30%',
          transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
    </div>
  );
}

function Float3D({ children, className = '', delay = 0, duration = 6 }) {
  return (
    <div
      className={className}
      style={{
        animation: `float3d ${duration}s ease-in-out ${delay}s infinite`,
      }}
    >
      {children}
    </div>
  );
}

// ─── Progress Steps ───────────────────────────────────────────────────────────

function StepIndicator({ currentStep, steps }) {
  return (
    <div className="flex items-center justify-between relative">
      <div className="absolute top-5 left-8 right-8 h-1 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 transition-all duration-700 rounded-full relative overflow-hidden"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        >
          <div className="absolute inset-0 animate-shimmer-bar" />
        </div>
      </div>
      {steps.map((step, idx) => (
        <div key={step.label} className="relative flex flex-col items-center gap-2.5 z-10">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center
            text-sm font-bold transition-all duration-500 ${idx + 1 <= currentStep
              ? 'bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 text-white shadow-lg shadow-violet-500/30 scale-110'
              : 'bg-white border-2 border-slate-200 text-slate-400 hover:border-violet-300'
            }`}>
            {idx + 1 < currentStep
              ? <CheckCircle size={18} />
              : <step.icon size={16} />}
          </div>
          <span className={`text-xs font-semibold hidden sm:block transition-colors duration-300 ${
            idx + 1 <= currentStep ? 'text-violet-700' : 'text-slate-400'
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
    { label: 'Upload', icon: Upload },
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
      form.tags.forEach(t => data.append('moduleTags', t));
      await axios.post('/api/resources', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.custom((t) => (
        <div
          onClick={() => { 
            toast.dismiss(t.id); 
            navigate('/notifications'); 
          }}
          className="max-w-xs w-full bg-gray-800/95 backdrop-blur-xl border border-white/10 text-white shadow-2xl rounded-2xl pointer-events-auto flex cursor-pointer transform transition-all hover:bg-gray-700/90 animate-slide-up"
        >
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="mt-1">
                <div className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.6)]" />
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-bold text-white">Upload Successful</p>
                <p className="mt-1 text-xs text-gray-300">Resource uploaded! Pending admin approval.</p>
              </div>
            </div>
          </div>
        </div>
      ), { duration: 4000 });
      
      navigate('/resources');
    } catch (err) {
      toast.custom((t) => (
        <div
          onClick={() => { 
            toast.dismiss(t.id); 
            navigate('/notifications'); 
          }}
          className="max-w-xs w-full bg-gray-800/95 backdrop-blur-xl border border-white/10 text-white shadow-2xl rounded-2xl pointer-events-auto flex cursor-pointer transform transition-all hover:bg-gray-700/90 animate-slide-up"
        >
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="mt-1">
                <div className="w-2 h-2 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.6)]" />
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-bold text-white">Upload Failed</p>
                <p className="mt-1 text-xs text-gray-300">{err.response?.data?.message || 'Upload failed'}</p>
              </div>
            </div>
          </div>
        </div>
      ), { duration: 4000 });
    } finally {
      setLoading(false);
    }
  };

  const fileInfo = file
    ? FILE_ICONS[file.type] || { icon: File, color: 'text-violet-500', bg: 'bg-violet-50', gradient: 'from-violet-500 to-purple-600' }
    : null;
  const FileIcon = fileInfo?.icon;

  const benefits = [
    { icon: Star, label: 'Earn Points', desc: 'Get rewarded for sharing' },
    { icon: Award, label: 'Get Badges', desc: 'Unlock achievements' },
    { icon: TrendingUp, label: 'Build Reputation', desc: 'Become a top contributor' },
  ];

  return (
    <>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          25% { transform: translateY(-12px) rotateX(2deg) rotateY(3deg); }
          50% { transform: translateY(-6px) rotateX(-1deg) rotateY(-2deg); }
          75% { transform: translateY(-15px) rotateX(1deg) rotateY(1deg); }
        }

        @keyframes shimmer-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer-bar {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%);
          animation: shimmer-bar 2s ease-in-out infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          background-size: 200% 100%;
          animation: shimmer 2.5s infinite;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slide-down { animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1); }

        @keyframes fadeScale {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-scale { animation: fadeScale 0.4s cubic-bezier(0.16, 1, 0.3, 1); }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(139,92,246,0.3); }
          50% { box-shadow: 0 0 40px rgba(217,70,239,0.4), 0 0 60px rgba(236,72,153,0.2); }
        }
        .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }

        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
        {/* ── Hero Header ── */}
        <div className="relative overflow-hidden">
          <GradientOrbs />
          
          {/* Grid pattern */}
          <div className="absolute inset-0 -z-10" style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.06) 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }} />

          {/* Floating elements */}
          <Float3D className="absolute top-16 right-[8%] hidden lg:block" delay={0} duration={7}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-violet-500/10 border border-violet-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Shield size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Community Verified</span>
                <span className="text-xs text-slate-400">Quality guaranteed</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute bottom-20 right-[12%] hidden lg:block" delay={1.5} duration={8}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-pink-500/10 border border-pink-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                <Heart size={18} className="text-white fill-white/50" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Help Others</span>
                <span className="text-xs text-slate-400">Make an impact</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute top-32 left-[5%] hidden lg:block" delay={0.8} duration={9}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-fuchsia-500/10 border border-fuchsia-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                <Star size={18} className="text-white fill-white/50" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Earn Rewards</span>
                <span className="text-xs text-slate-400">Points & badges</span>
              </div>
            </div>
          </Float3D>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full
                  bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700
                  text-sm font-semibold shadow-lg shadow-violet-500/10">
                  <Sparkles size={16} className="text-amber-500 animate-pulse" />
                  Share Knowledge, Earn Rewards
                  <span className="flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-violet-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
                  </span>
                </div>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black
                  text-slate-900 tracking-tight leading-[1.1]">
                  Upload
                  <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 
                    bg-clip-text text-transparent animate-gradient-x">
                    Resource
                  </span>
                </h1>
                <p className="text-slate-500 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
                  Share notes, past papers or slides with the community and 
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {' '}earn contribution points
                  </span>
                </p>

                {/* Benefits */}
                <div className="flex items-center justify-center gap-6 pt-4">
                  {benefits.map((b, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                        <b.icon size={14} className="text-violet-600" />
                      </div>
                      <span className="text-slate-600 font-medium hidden sm:block">{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* ── Main Form ── */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-4 pb-20">
          {/* Progress Steps */}
          <ScrollReveal delay={100}>
            <TiltCard intensity={5}>
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-violet-500/5 p-8 mb-8">
                <StepIndicator currentStep={getStep()} steps={steps} />
              </div>
            </TiltCard>
          </ScrollReveal>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* ── Section 1: Basic Details ── */}
            <ScrollReveal delay={150}>
              <TiltCard intensity={4}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-violet-500/5 overflow-hidden">
                  <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-violet-50/50 via-fuchsia-50/30 to-transparent">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                        <FileText size={22} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-slate-800 text-lg">Resource Details</h2>
                        <p className="text-slate-400 text-sm">Basic information about your resource</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 space-y-6">
                    {/* Title */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        Title <span className="text-pink-500">*</span>
                      </label>
                      <input
                        className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                        placeholder="e.g. CS3012 Algorithm Design Past Paper 2023"
                        required
                        value={form.title}
                        onChange={e => setForm({ ...form, title: e.target.value })}
                        onBlur={fetchTags}
                      />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        Description
                        <span className="text-slate-400 text-xs font-normal">(optional)</span>
                      </label>
                      <textarea
                        className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 h-32 resize-none focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                        placeholder="Brief description of the resource content..."
                        value={form.description}
                        onChange={e => setForm({ ...form, description: e.target.value })}
                      />
                    </div>

                    {/* Type Selection Cards */}
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        Resource Type <span className="text-pink-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {TYPE_OPTIONS.map(opt => (
                          <MagneticButton
                            key={opt.value}
                            type="button"
                            onClick={() => setForm({ ...form, type: opt.value })}
                            className={`relative p-5 rounded-2xl border-2 text-center transition-all duration-300 ${form.type === opt.value
                              ? `${opt.border} ${opt.bg} ring-2 ${opt.ring}/30 shadow-lg ${opt.shadow}`
                              : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/30 hover:shadow-md'
                            }`}
                          >
                            <span className="text-3xl block mb-2">{opt.icon}</span>
                            <span className={`text-sm font-bold block ${form.type === opt.value ? 'text-slate-800' : 'text-slate-600'}`}>
                              {opt.label}
                            </span>
                            <span className="text-[10px] text-slate-400 mt-1 block">{opt.desc}</span>
                            {form.type === opt.value && (
                              <div className="absolute -top-2 -right-2">
                                <div className={`w-7 h-7 rounded-xl bg-gradient-to-br ${opt.gradient} flex items-center justify-center shadow-lg`}>
                                  <CheckCircle size={14} className="text-white" />
                                </div>
                              </div>
                            )}
                          </MagneticButton>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>

            {/* ── Section 2: Module Info ── */}
            <ScrollReveal delay={200}>
              <TiltCard intensity={4}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-fuchsia-500/5 overflow-hidden">
                  <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-fuchsia-50/50 via-pink-50/30 to-transparent">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                        <GraduationCap size={22} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-slate-800 text-lg">Module Information</h2>
                        <p className="text-slate-400 text-sm">Help students find your resource easily</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 space-y-6">
                    {/* Faculty */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        Faculty <span className="text-pink-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                          value={form.faculty}
                          onChange={e => setForm({ ...form, faculty: e.target.value })}
                          required
                        >
                          <option value="">Select Faculty</option>
                          {faculties.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                        <ChevronDown size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    {/* Year, Semester, Module */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="block text-slate-700 text-sm font-bold">Year</label>
                        <div className="relative">
                          <select
                            className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                            value={form.year}
                            onChange={e => setForm({ ...form, year: e.target.value })}
                          >
                            {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>Year {y}</option>)}
                          </select>
                          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-slate-700 text-sm font-bold">Semester</label>
                        <div className="relative">
                          <select
                            className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                            value={form.semester}
                            onChange={e => setForm({ ...form, semester: e.target.value })}
                          >
                            <option value="1">Sem 1</option>
                            <option value="2">Sem 2</option>
                          </select>
                          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-1 text-slate-700 text-sm font-bold">
                          Module <span className="text-pink-500">*</span>
                        </label>
                        <input
                          className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                          placeholder="CS3012"
                          required
                          value={form.module}
                          onChange={e => setForm({ ...form, module: e.target.value })}
                          onBlur={fetchTags}
                        />
                      </div>
                    </div>

                    {/* Smart Tags */}
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                          <Tag size={12} className="text-violet-600" />
                        </div>
                        Module Tags
                        <span className="text-slate-400 text-xs font-normal">(optional)</span>
                      </label>

                      {form.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {form.tags.map(t => (
                            <span key={t} className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 border border-violet-200 animate-fade-scale shadow-sm">
                              #{t}
                              <button type="button" onClick={() => removeTag(t)} className="text-violet-400 hover:text-pink-500 transition-colors">
                                <X size={14} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      {suggestedTags.length > 0 && (
                        <div className="p-5 bg-gradient-to-br from-violet-50/80 via-fuchsia-50/50 to-pink-50/30 border border-violet-200/60 rounded-2xl space-y-3">
                          <div className="flex items-center gap-2">
                            <Zap size={14} className="text-amber-500" />
                            <p className="text-sm font-bold text-violet-700">AI Suggested Tags</p>
                            <span className="text-xs text-slate-400">(click to add)</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {suggestedTags.filter(t => !form.tags.includes(t)).map(t => (
                              <MagneticButton key={t} type="button" onClick={() => addTag(t)}
                                className="group text-sm font-semibold px-4 py-2 rounded-xl bg-white border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 cursor-pointer transition-all duration-300 flex items-center gap-1.5 shadow-sm hover:shadow-md">
                                <span className="text-violet-400 group-hover:text-violet-600 transition-colors text-lg">+</span>
                                {t}
                              </MagneticButton>
                            ))}
                          </div>
                        </div>
                      )}

                      {suggestedTags.length === 0 && (form.title || form.module) && (
                        <MagneticButton type="button" onClick={fetchTags}
                          className="flex items-center gap-2 text-sm text-violet-600 hover:text-fuchsia-600 font-semibold transition-colors">
                          <Sparkles size={14} />
                          Get AI tag suggestions
                        </MagneticButton>
                      )}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>

            {/* ── Section 3: Premium Toggle ── */}
            <ScrollReveal delay={250}>
              <TiltCard intensity={4}>
                <div className={`rounded-3xl border-2 overflow-hidden transition-all duration-500 ${form.isPremium
                  ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-orange-50/50 to-yellow-50/30 shadow-2xl shadow-amber-500/20'
                  : 'border-slate-200/60 bg-white/80 backdrop-blur-sm shadow-xl shadow-violet-500/5'
                }`}>
                  <div className="p-8 space-y-5">
                    <div className="flex items-center gap-5">
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, isPremium: !form.isPremium })}
                        className={`relative w-14 h-8 rounded-full transition-all duration-500 shrink-0 ${form.isPremium
                          ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 shadow-lg shadow-amber-500/30'
                          : 'bg-slate-200 hover:bg-slate-300'
                        }`}
                      >
                        <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-500 flex items-center justify-center ${form.isPremium ? 'left-7' : 'left-1'
                        }`}>
                          {form.isPremium && <Crown size={12} className="text-amber-500" />}
                        </div>
                      </button>

                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${form.isPremium
                          ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-amber-500 shadow-lg shadow-amber-500/30'
                          : 'bg-slate-100 border-2 border-slate-200'
                        }`}>
                          <Crown size={20} className={form.isPremium ? 'text-white' : 'text-slate-400'} />
                        </div>
                        <div>
                          <span className="font-display font-bold text-slate-800 text-lg block">Premium Resource</span>
                          <span className="text-sm text-slate-400">Set a price for your resource</span>
                        </div>
                      </div>
                    </div>

                    {form.isPremium && (
                      <div className="pl-[4.5rem] space-y-4 animate-slide-down">
                        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-100/60 border border-amber-200">
                          <Info size={16} className="text-amber-600 shrink-0" />
                          <p className="text-sm text-amber-700">
                            Students will need to purchase this resource to download it.
                          </p>
                        </div>
                        <div className="space-y-2">
                          <label className="block text-amber-700 text-sm font-bold">Price (LKR)</label>
                          <div className="relative">
                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-amber-600 font-bold text-sm">LKR</span>
                            <input
                              type="number"
                              className="w-full py-3.5 pl-16 pr-5 text-sm rounded-2xl border-2 border-amber-200 bg-white text-slate-800 placeholder-amber-400 focus:border-amber-400 focus:outline-none focus:ring-4 focus:ring-amber-500/10 transition-all duration-300"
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
              </TiltCard>
            </ScrollReveal>

            {/* ── Section 4: File Upload ── */}
            <ScrollReveal delay={300}>
              <TiltCard intensity={4}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-pink-500/5 overflow-hidden">
                  <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-pink-50/50 via-rose-50/30 to-transparent">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-red-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
                        <Upload size={22} className="text-white" />
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-slate-800 text-lg">Upload File</h2>
                        <p className="text-slate-400 text-sm">PDF, DOC, DOCX, PPT, PPTX, JPG, PNG (max 50MB)</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-8">
                    <div
                      className={`rounded-3xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-500 relative overflow-hidden ${dragActive
                        ? 'border-violet-400 bg-gradient-to-br from-violet-50 via-fuchsia-50 to-pink-50 scale-[1.02]'
                        : file
                          ? 'border-violet-300 bg-gradient-to-br from-violet-50/50 via-fuchsia-50/30 to-pink-50/30'
                          : 'border-slate-300 hover:border-violet-300 hover:bg-gradient-to-br hover:from-violet-50/30 hover:to-fuchsia-50/20'
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => !file && fileInputRef.current?.click()}
                    >
                      {/* Background decoration */}
                      {dragActive && (
                        <div className="absolute inset-0 animate-pulse-glow rounded-3xl" />
                      )}

                      {file ? (
                        <div className="space-y-4 relative">
                          <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${fileInfo.gradient} flex items-center justify-center shadow-xl`}>
                            <FileIcon size={36} className="text-white" />
                          </div>
                          <div>
                            <p className="font-display font-bold text-slate-800 text-lg">{file.name}</p>
                            <p className="text-slate-400 text-sm mt-1">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                          <MagneticButton
                            type="button"
                            onClick={handleRemoveFile}
                            className="inline-flex items-center gap-2 text-sm font-bold text-rose-600 hover:text-rose-700 bg-rose-50 px-5 py-2.5 rounded-xl border border-rose-200 hover:border-rose-300 hover:shadow-lg transition-all duration-300"
                          >
                            <X size={14} /> Remove file
                          </MagneticButton>
                        </div>
                      ) : (
                        <div className="space-y-5 relative">
                          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-violet-100 via-fuchsia-100 to-pink-100 border-2 border-dashed border-violet-300 flex items-center justify-center group-hover:border-violet-400 transition-all duration-300">
                            <Upload size={32} className="text-violet-400" />
                          </div>
                          <div>
                            <p className="text-slate-700 font-bold text-lg">
                              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">Click to upload</span>
                              {' '}or drag & drop
                            </p>
                            <p className="text-slate-400 mt-2">
                              Supports PDF, DOC, DOCX, PPT, PPTX, JPG, PNG
                            </p>
                            <p className="text-slate-300 text-sm mt-1">Maximum file size: 50MB</p>
                          </div>
                        </div>
                      )}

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
              </TiltCard>
            </ScrollReveal>

            {/* ── Submit ── */}
            <ScrollReveal delay={350}>
              <div className="space-y-5">
                <div className="flex items-start gap-4 px-6 py-5 rounded-2xl bg-gradient-to-r from-violet-50 via-fuchsia-50 to-pink-50 border border-violet-200/60">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30 shrink-0">
                    <Shield size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-violet-800">Quality Assurance</p>
                    <p className="text-sm text-violet-600 mt-0.5">
                      Your resource will be reviewed by our admin team before being published.
                    </p>
                  </div>
                </div>

                <MagneticButton
                  type="submit"
                  disabled={loading}
                  className={`group relative w-full py-5 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 transition-all duration-500 overflow-hidden ${loading
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-2xl shadow-violet-500/30 hover:shadow-3xl hover:shadow-violet-500/40 hover:-translate-y-1'
                  }`}
                >
                  {!loading && (
                    <div className="absolute inset-0 animate-shimmer" />
                  )}
                  {loading ? (
                    <>
                      <Loader size={22} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Rocket size={20} />
                      Upload Resource
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </MagneticButton>
              </div>
            </ScrollReveal>
          </form>
        </div>
      </div>
    </>
  );
}