import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  MessageSquare, AlertCircle, Send, Sparkles, ArrowRight,
  HelpCircle, BookOpen, GraduationCap, ChevronDown, X,
  Lightbulb, Star, Award, TrendingUp,
  Users, Target, Rocket, Image as ImageIcon
} from 'lucide-react';

const faculties = [
  'Engineering',
  'Science',
  'Business',
  'Medicine',
  'Arts & Humanities',
  'Law',
  'Computing',
  'Education',
];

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

  const handleMouseMove = useCallback(
    (e) => {
      if (!cardRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateX = (0.5 - y) * intensity;
      const rotateY = (x - 0.5) * intensity;

      setTransform(
        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`
      );
      setGlare({ x: x * 100, y: y * 100, opacity: 0.1 });
    },
    [intensity]
  );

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
        className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,${glare.opacity}), transparent 50%)`,
        }}
      />
    </div>
  );
}

function MagneticButton({
  children,
  className = '',
  onClick,
  disabled,
  type = 'button',
  ...props
}) {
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
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-15%',
          left: '-5%',
          transform: `translate(${mousePos.x * 25}px, ${mousePos.y * 25}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-20"
        style={{
          background:
            'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          top: '50%',
          right: '-10%',
          transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
          transition: 'transform 0.8s ease-out',
        }}
      />
      <div
        className="absolute w-[350px] h-[350px] rounded-full blur-3xl opacity-15"
        style={{
          background:
            'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(139,92,246,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          left: '20%',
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

function CheckIcon() {
  return <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />;
}

export default function AskQuestionPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [pendingForm, setPendingForm] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const [form, setForm] = useState({
    title: '',
    content: '',
    module: '',
    faculty: '',
    year: '1',
    questionType: 'essay',
    mcqOptions: ['', '', '', ''],
    isUrgent: false,
  });

  const [errors, setErrors] = useState({});

  const tips = [
    { icon: Target, text: 'Be specific about what you need help with' },
    { icon: BookOpen, text: 'Include relevant context or code examples' },
    { icon: Lightbulb, text: "Mention what you've already tried" },
  ];

  const validateForm = () => {
    const newErrors = {};
    const moduleRegex = /^[A-Z][A-Za-z0-9]{5}$/;

    if (!form.title.trim()) {
      newErrors.title = 'Question title is required';
    } else if (form.title.trim().length < 20) {
      newErrors.title = 'Title must be at least 20 characters';
    }

    if (!form.content.trim()) {
      newErrors.content = 'Question details are required';
    } else if (form.content.trim().length < 30) {
      newErrors.content = 'Question details must be at least 30 characters';
    }

    if (!form.module.trim()) {
      newErrors.module = 'Module is required';
    } else if (!moduleRegex.test(form.module.trim())) {
      newErrors.module =
        'Module must be exactly 6 characters and start with a capital letter (example: IT3030)';
    }

    if (!form.questionType) {
      newErrors.questionType = 'Please select a question type';
    }

    if (
      form.questionType === 'mcq' ||
      form.questionType === 'multiple_choice_question'
    ) {
      const cleanOptions = form.mcqOptions.map((opt) => opt.trim());

      if (cleanOptions.some((opt) => !opt)) {
        newErrors.mcqOptions = 'All 4 answers are required';
      } else {
        const uniqueOptions = new Set(cleanOptions.map((opt) => opt.toLowerCase()));
        if (uniqueOptions.size !== 4) {
          newErrors.mcqOptions = 'All 4 answers must be different';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === 'module' ? value.toUpperCase() : name === 'isUrgent' ? e.target.checked : value,
      ...(name === 'questionType' ? { mcqOptions: ['', '', '', ''] } : {}),
    }));

    if (name === 'content') {
      setCharCount(value.length);
    }

    setErrors((prev) => ({
      ...prev,
      [name]: '',
      mcqOptions: '',
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (images.length + files.length >= 5) {
      toast.error('You can only upload up to 4 images.');
      return;
    }

    const validFiles = files.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`Image ${file.name} is larger than 10MB.`);
        return false;
      }
      return true;
    });

    setImages(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...form.mcqOptions];
    updatedOptions[index] = value;

    setForm((prev) => ({
      ...prev,
      mcqOptions: updatedOptions,
    }));

    setErrors((prev) => ({
      ...prev,
      mcqOptions: '',
    }));
  };

  const buildMcqOptionsPayload = () =>
    form.mcqOptions.map((opt) => ({
      text: opt.trim(),
    }));

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the form errors');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('content', form.content.trim());
      formData.append('module', form.module.trim());
      if (form.faculty) formData.append('faculty', form.faculty);
      formData.append('year', form.year);
      formData.append('questionType', form.questionType);
      
      const mcqOptions =
        form.questionType === 'mcq' || form.questionType === 'multiple_choice_question'
          ? buildMcqOptionsPayload()
          : [];
      formData.append('mcqOptions', JSON.stringify(mcqOptions));
      formData.append('isUrgent', form.isUrgent);

      images.forEach(img => {
        formData.append('images', img);
      });

      const res = await axios.post('/api/questions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.hasSimilar) {
        setSimilar(res.data.similar);
        setPendingForm(formData);
        setLoading(false);
        return;
      }

      toast.success(res.data.message || 'Question posted successfully');
      navigate(`/questions/${res.data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post question');
    } finally {
      setLoading(false);
    }
  };

  const handleForce = async () => {
    if (!pendingForm) return;

    setLoading(true);
    try {
      const res = await axios.post('/api/questions/force', pendingForm, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data.message || 'Question posted successfully');
      navigate(`/questions/${res.data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: translateY(0px) rotateX(0deg) rotateY(0deg); }
          25% { transform: translateY(-10px) rotateX(2deg) rotateY(3deg); }
          50% { transform: translateY(-5px) rotateX(-1deg) rotateY(-2deg); }
          75% { transform: translateY(-12px) rotateX(1deg) rotateY(1deg); }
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
        <div className="relative overflow-hidden">
          <GradientOrbs />

          <div
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.06) 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />

          <Float3D className="absolute top-16 right-[10%] hidden lg:block" delay={0} duration={7}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-violet-500/10 border border-violet-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Users size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Community Help</span>
                <span className="text-xs text-slate-400">Get answers fast</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute bottom-16 right-[15%] hidden lg:block" delay={1.2} duration={8}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-pink-500/10 border border-pink-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
                <Award size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">+5 Points</span>
                <span className="text-xs text-slate-400">For asking</span>
              </div>
            </div>
          </Float3D>

          <Float3D className="absolute top-24 left-[8%] hidden lg:block" delay={0.6} duration={9}>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl shadow-fuchsia-500/10 border border-fuchsia-100 px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                <Lightbulb size={18} className="text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-800 block">Learn Together</span>
                <span className="text-xs text-slate-400">Share knowledge</span>
              </div>
            </div>
          </Float3D>

          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
            <ScrollReveal>
              <div className="text-center space-y-5">
                <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700 text-sm font-semibold shadow-lg shadow-violet-500/10">
                  <HelpCircle size={16} className="text-fuchsia-500" />
                  Community Q&A
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-slate-900 tracking-tight leading-[1.1]">
                  Ask a
                  <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent animate-gradient-x">
                    Question
                  </span>
                </h1>

                <p className="text-slate-500 text-lg sm:text-xl max-w-lg mx-auto leading-relaxed">
                  Get help from the community and
                  <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                    {' '}earn +5 points{' '}
                  </span>
                  for every question
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-4 pb-20">
          <div className="grid lg:grid-cols-3 gap-6">
            <ScrollReveal delay={100} className="lg:col-span-1 order-2 lg:order-1">
              <div className="space-y-4 lg:sticky lg:top-8">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 shadow-lg shadow-violet-500/5 p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-md shadow-violet-500/30">
                      <Sparkles size={16} className="text-white" />
                    </div>
                    <h3 className="font-bold text-slate-800">Pro Tips</h3>
                  </div>

                  <div className="space-y-3">
                    {tips.map((tip, i) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-violet-50/50 to-fuchsia-50/30 border border-violet-100/60">
                        <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                          <tip.icon size={14} className="text-violet-500" />
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{tip.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 rounded-2xl p-5 shadow-xl shadow-violet-500/20">
                  <div className="text-white/90 space-y-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={18} />
                      <span className="font-bold">Question Stats</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                        <div className="text-2xl font-black">89%</div>
                        <div className="text-xs text-white/70">Get Answered</div>
                      </div>
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                        <div className="text-2xl font-black">&lt;2h</div>
                        <div className="text-xs text-white/70">Avg Response</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={150} className="lg:col-span-2 order-1 lg:order-2">
              <TiltCard intensity={3}>
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-2xl shadow-violet-500/10 overflow-hidden">
                  {similar.length > 0 && (
                    <div className="p-6 bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-b border-amber-200 animate-slide-down">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
                          <AlertCircle size={20} className="text-white" />
                        </div>

                        <div className="flex-1 space-y-3">
                          <div>
                            <h3 className="font-bold text-amber-800">Similar questions found!</h3>
                            <p className="text-sm text-amber-600 mt-0.5">Check if these answer your question:</p>
                          </div>

                          <div className="space-y-2">
                            {similar.map((q) => (
                              <Link
                                key={q._id}
                                to={`/questions/${q._id}`}
                                className="group flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-amber-200 hover:border-violet-300 hover:shadow-md transition-all duration-300"
                              >
                                <MessageSquare size={14} className="text-amber-500 group-hover:text-violet-500 transition-colors" />
                                <span className="text-sm font-medium text-slate-700 group-hover:text-violet-700 transition-colors flex-1">
                                  {q.title}
                                </span>
                                <ArrowRight size={14} className="text-slate-400 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
                              </Link>
                            ))}
                          </div>

                          <div className="flex gap-3 pt-2">
                            <MagneticButton
                              onClick={handleForce}
                              disabled={loading}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-bold text-sm shadow-lg shadow-violet-500/30 hover:shadow-xl transition-all duration-300"
                            >
                              <Send size={14} />
                              Post Anyway
                            </MagneticButton>

                            <MagneticButton
                              onClick={() => setSimilar([])}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-700 font-bold text-sm hover:border-violet-300 hover:text-violet-700 transition-all duration-300"
                            >
                              <X size={14} />
                              Edit Question
                            </MagneticButton>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        <HelpCircle size={14} className="text-violet-500" />
                        Question Title
                        <span className="text-pink-500">*</span>
                      </label>
                      <input
                        name="title"
                        className="w-full py-4 px-5 text-base rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                        placeholder="e.g. How does dynamic programming differ from greedy algorithms?"
                        value={form.title}
                        onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                      />
                      <p className="text-xs text-slate-400 pl-1">{form.title.trim().length}/20 minimum characters</p>
                      {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        <MessageSquare size={14} className="text-fuchsia-500" />
                        Question Type
                        <span className="text-pink-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          name="questionType"
                          className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                          value={form.questionType}
                          onChange={handleChange}
                        >
                          <option value="essay">Essay</option>
                          <option value="mcq">MCQ</option>
                          <option value="multiple_choice_question">Multiple Choice Question</option>
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                      {errors.questionType && <p className="text-red-500 text-sm">{errors.questionType}</p>}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <BookOpen size={14} className="text-fuchsia-500" />
                          Details
                          <span className="text-pink-500">*</span>
                        </label>
                        <span className={`text-xs font-medium ${charCount > 500 ? 'text-violet-600' : 'text-slate-400'}`}>
                          {charCount} characters
                        </span>
                      </div>
                      <textarea
                        name="content"
                        className="w-full py-4 px-5 text-base rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 h-44 resize-none focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                        placeholder="Explain your question in detail. Include any code, error messages, or what you've already tried..."
                        value={form.content}
                        onChange={handleChange}
                      />
                      <p className="text-xs text-slate-400 pl-1">{form.content.trim().length}/30 minimum characters</p>
                      {errors.content && <p className="text-red-500 text-sm">{errors.content}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        <ImageIcon size={14} className="text-violet-500" />
                        Attach Image (Optional)
                      </label>
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <ImageIcon className="w-8 h-8 mb-3 text-slate-400" />
                            <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-slate-500">PNG, JPG, JPEG (MAX. 10MB)</p>
                          </div>
                          <input multiple type="file" className="hidden" accept="image/png, image/jpeg, image/jpg" onChange={handleImageChange} disabled={images.length >= 4} />
                        </label>
                      </div>
                      {imagePreviews.length > 0 && (
                        <div className="flex flex-wrap items-center gap-4 mt-4">
                          {imagePreviews.map((preview, idx) => (
                            <div key={idx} className="relative inline-block mt-4">
                              <img src={preview} alt={`Preview ${idx + 1}`} className="h-32 object-contain rounded-xl border border-slate-200" />
                              <button
                                type="button"
                                onClick={() => removeImage(idx)}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 shadow-md transition-colors"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {(form.questionType === 'mcq' || form.questionType === 'multiple_choice_question') && (
                      <div className="space-y-3">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <CheckIcon />
                          Answers
                          <span className="text-pink-500">*</span>
                        </label>

                        {form.mcqOptions.map((option, index) => (
                          <input
                            key={index}
                            className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                            type="text"
                            placeholder={`Answer ${index + 1}`}
                            value={option}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                          />
                        ))}

                        {errors.mcqOptions && <p className="text-red-500 text-sm">{errors.mcqOptions}</p>}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <GraduationCap size={14} className="text-pink-500" />
                          Module
                          <span className="text-pink-500">*</span>
                        </label>
                        <input
                          name="module"
                          maxLength={6}
                          className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 uppercase focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                          placeholder="IT3030"
                          value={form.module}
                          onChange={handleChange}
                        />
                        {errors.module && <p className="text-red-500 text-sm">{errors.module}</p>}
                      </div>

                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                          <BookOpen size={14} className="text-violet-500" />
                          Faculty
                        </label>
                        <div className="relative">
                          <select
                            name="faculty"
                            className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                            value={form.faculty}
                            onChange={handleChange}
                          >
                            <option value="">Select Faculty</option>
                            {faculties.map((f) => (
                              <option key={f} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
                        <Award size={14} className="text-amber-500" />
                        Year
                      </label>
                      <div className="relative">
                        <select
                          name="year"
                          className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                          value={form.year}
                          onChange={handleChange}
                        >
                          <option value="1">Year 1</option>
                          <option value="2">Year 2</option>
                          <option value="3">Year 3</option>
                          <option value="4">Year 4</option>
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="flex items-center h-5">
                        <input
                          id="isUrgent"
                          name="isUrgent"
                          type="checkbox"
                          checked={form.isUrgent}
                          onChange={handleChange}
                          className="w-5 h-5 rounded border-slate-300 text-fuchsia-600 focus:ring-fuchsia-500"
                        />
                      </div>
                      <div className="flex-1">
                        <label htmlFor="isUrgent" className="font-bold text-slate-800 flex items-center gap-2">
                          Mark as Urgent Quiz/Question <AlertCircle size={16} className="text-pink-500" />
                        </label>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Urgent questions get answered faster and reward users with extra points.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-violet-50 via-fuchsia-50 to-pink-50 border border-violet-200/60">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                        <Star size={22} className="text-white fill-white/50" />
                      </div>
                      <div>
                        <p className="font-bold text-violet-800">Earn +5 Points</p>
                        <p className="text-sm text-violet-600">For posting a quality question</p>
                      </div>
                    </div>

                    <MagneticButton
                      type="submit"
                      disabled={loading}
                      className={`group relative w-full py-5 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 transition-all duration-500 overflow-hidden ${
                        loading
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-2xl shadow-violet-500/30 hover:shadow-violet-500/40 hover:-translate-y-1'
                      }`}
                    >
                      {!loading && <div className="absolute inset-0 animate-shimmer" />}
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Rocket size={20} />
                          Post Question
                          <span className="px-2 py-0.5 rounded-full bg-white/20 text-sm">+5 pts</span>
                          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </MagneticButton>
                  </form>
                </div>
              </TiltCard>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </>
  );
}