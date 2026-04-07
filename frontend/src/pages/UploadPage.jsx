import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Upload, Tag, X, Plus, Sparkles, CheckCircle,
  AlertCircle, Loader, RefreshCw, Info, FileText,
  Star, Zap, Crown, Shield, TrendingUp, Award, ChevronDown
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

const FACULTIES = [
  'Computing', 'Engineering', 'Science', 'Business',
  'Medicine', 'Law', 'Arts & Humanities', 'Education'
];

const ALLOWED_EXTS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png'];
const MAX_FILE_MB = 50;
const MAX_TAGS = 10;

const TYPE_OPTIONS = [
  { value: 'lecture_note', label: 'Lecture Note', icon: '📝', gradient: 'from-violet-500 to-purple-600' },
  { value: 'past_paper', label: 'Past Paper', icon: '📄', gradient: 'from-fuchsia-500 to-pink-600' },
  { value: 'slide', label: 'Slides', icon: '🖥️', gradient: 'from-pink-500 to-rose-600' },
  { value: 'assignment', label: 'Assignment', icon: '📋', gradient: 'from-indigo-500 to-purple-600' },
  { value: 'solution', label: 'Solution', icon: '✅', gradient: 'from-emerald-500 to-teal-600' },
  { value: 'other', label: 'Other', icon: '📎', gradient: 'from-purple-500 to-indigo-600' },
];

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

const fmtSize = (b) => {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
};

const fileIcon = (name = '') => {
  const ext = name.split('.').pop()?.toLowerCase();
  return {
    pdf: '📄', doc: '📝', docx: '📝', ppt: '📊', pptx: '📊',
    jpg: '🖼️', jpeg: '🖼️', png: '🖼️'
  }[ext] || '📎';
};

const validateFile = (f) => {
  if (!f) return '';
  const ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXTS.includes(ext))
    return `File type not allowed. Accepted: ${ALLOWED_EXTS.join(', ')}`;
  if (f.size > MAX_FILE_MB * 1024 * 1024)
    return `File too large (${fmtSize(f.size)}). Max ${MAX_FILE_MB} MB.`;
  if (f.size === 0) return 'File appears to be empty.';
  return '';
};

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATED BACKGROUND ORBS
// ═══════════════════════════════════════════════════════════════════════════

function GradientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      <div
        className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 animate-float"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(217,70,239,0.2) 50%, transparent 70%)',
          top: '-10%',
          left: '-10%',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-20 animate-float-delayed"
        style={{
          background: 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(249,115,22,0.2) 50%, transparent 70%)',
          bottom: '-10%',
          right: '-10%',
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// FLOATING BADGE
// ═══════════════════════════════════════════════════════════════════════════

function FloatingBadge({ icon: Icon, title, subtitle, delay = 0 }) {
  return (
    <div
      className="hidden lg:flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-violet-500/10 border border-violet-100 animate-float"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
        <Icon size={18} className="text-white" />
      </div>
      <div>
        <span className="text-sm font-bold text-slate-800 block">{title}</span>
        <span className="text-xs text-slate-400">{subtitle}</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TAG CHIP COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

const TagChip = ({ tag, onRemove, variant = 'selected' }) => {
  const styles = {
    selected: 'bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 border-violet-200 shadow-sm',
    suggested: 'bg-white text-slate-600 border-slate-200 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 cursor-pointer hover:shadow-md active:scale-95',
  };

  return (
    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-sm font-bold transition-all duration-300 ${styles[variant]}`}>
      {variant === 'suggested' && <span className="text-violet-400 text-lg">+</span>}
      {tag}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="hover:text-pink-500 transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </span>
  );
};

// ═══════════════════════════════════════════════════════════════════════════
// SMART TAG SECTION
// ═══════════════════════════════════════════════════════════════════════════

function SmartTagSection({
  selectedTags,
  suggestedTags,
  loadingTags,
  onAdd,
  onRemove,
  onRefresh,
  hasContent
}) {
  const [customInput, setCustomInput] = useState('');

  const availableSuggestions = suggestedTags.filter(t => !selectedTags.includes(t));
  const hasReachedLimit = selectedTags.length >= MAX_TAGS;

  const handleCustomAdd = () => {
    const tag = customInput.trim().toLowerCase().replace(/\s+/g, '-');
    if (!tag) return;
    if (selectedTags.includes(tag)) {
      toast('Tag already added.', { icon: 'ℹ️' });
      return;
    }
    if (hasReachedLimit) {
      toast.error(`Max ${MAX_TAGS} tags allowed.`);
      return;
    }
    onAdd(tag);
    setCustomInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCustomAdd();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-slate-700 text-sm font-bold">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
            <Tag size={12} className="text-violet-600" />
          </div>
          Module Tags
          <span className="text-slate-400 text-xs font-normal">(optional, max {MAX_TAGS})</span>
        </label>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold ${hasReachedLimit ? 'text-rose-500' : 'text-slate-400'}`}>
            {selectedTags.length}/{MAX_TAGS}
          </span>
          {hasContent && suggestedTags.length > 0 && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loadingTags}
              className="p-1.5 rounded-lg text-violet-400 hover:text-fuchsia-600 hover:bg-violet-50 transition-all disabled:opacity-40"
              title="Refresh suggestions"
            >
              <RefreshCw size={14} className={loadingTags ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 border border-violet-200/60">
        <Sparkles size={16} className="text-violet-500 shrink-0 mt-0.5 animate-pulse" />
        <div className="text-sm">
          <p className="font-semibold text-violet-700">Smart Tag Suggestions</p>
          <p className="text-violet-600 text-xs mt-0.5">
            {hasContent
              ? 'Tags are being suggested automatically as you type'
              : 'Start typing a title or description to see smart tag suggestions'}
          </p>
        </div>
      </div>

      {hasReachedLimit && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 animate-slide-down">
          <Info size={12} className="text-amber-600 shrink-0" />
          <p className="text-xs text-amber-700">
            Maximum {MAX_TAGS} tags reached. Remove tags to add more.
          </p>
        </div>
      )}

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2 animate-slide-down">
          {selectedTags.map(t => (
            <TagChip
              key={t}
              tag={`#${t}`}
              variant="selected"
              onRemove={() => onRemove(t)}
            />
          ))}
        </div>
      )}

      {(loadingTags || availableSuggestions.length > 0) && (
        <div className="p-5 bg-gradient-to-br from-violet-50/80 via-fuchsia-50/50 to-pink-50/30 border border-violet-200/60 rounded-2xl space-y-3 animate-slide-down">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {loadingTags ? (
                <>
                  <Loader size={14} className="text-violet-500 animate-spin" />
                  <p className="text-sm font-bold text-violet-700">Analyzing content...</p>
                </>
              ) : (
                <>
                  <Sparkles size={14} className="text-amber-500 animate-pulse" />
                  <p className="text-sm font-bold text-violet-700">AI Suggested Tags</p>
                  <span className="text-xs text-slate-400">
                    ({availableSuggestions.length} available)
                  </span>
                </>
              )}
            </div>
          </div>

          {loadingTags ? (
            <div className="flex gap-2">
              {[1, 2, 3, 4].map(i => (
                <div
                  key={i}
                  className="h-8 rounded-lg bg-gradient-to-r from-violet-200 to-fuchsia-200 animate-pulse"
                  style={{ width: `${60 + Math.random() * 60}px` }}
                />
              ))}
            </div>
          ) : availableSuggestions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {availableSuggestions.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => !hasReachedLimit && onAdd(tag)}
                  disabled={hasReachedLimit}
                  className="disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <TagChip tag={tag} variant="suggested" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}

      {!loadingTags && !hasContent && selectedTags.length === 0 && suggestedTags.length === 0 && (
        <div className="flex items-start gap-2 p-3 bg-violet-50 border border-dashed border-violet-200 rounded-xl">
          <Info size={13} className="text-violet-400 shrink-0 mt-0.5" />
          <p className="text-xs text-violet-600 leading-relaxed">
            Fill in the title and description — tags will be suggested automatically!
          </p>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-xs text-slate-500 font-medium flex items-center gap-1">
          <Tag size={10} />
          Add Custom Tag
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 py-2.5 px-4 text-sm rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 lowercase"
            placeholder="e.g. algorithms, data-structures"
            value={customInput}
            onChange={e => setCustomInput(e.target.value.toLowerCase())}
            onKeyDown={handleKeyDown}
            maxLength={30}
            disabled={hasReachedLimit}
          />
          <button
            type="button"
            onClick={handleCustomAdd}
            disabled={!customInput.trim() || hasReachedLimit}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300 flex items-center gap-1.5"
          >
            <Plus size={14} />
            Add
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Press Enter to add · Lowercase with hyphens only
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN UPLOAD PAGE
// ═══════════════════════════════════════════════════════════════════════════

export default function UploadPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'lecture_note',
    faculty: '',
    year: '1',
    semester: '1',
    module: '',
    isPremium: false,
    price: '',
    tags: [],
  });

  const [file, setFile] = useState(null);
  const [fileErr, setFileErr] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingTags, setLoadingTags] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState([]);

  const inputRef = useRef(null);
  const dragCounter = useRef(0);
  const tagDebounceRef = useRef(null);
  const lastFetchRef = useRef({ title: '', module: '', description: '' });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // ═══════════════════════════════════════════════════════════════════════════
  // AUTO TAG SUGGESTION
  // ═══════════════════════════════════════════════════════════════════════════

  const fetchTagSuggestions = useCallback(async (forceRefresh = false) => {
    const trimmedTitle = form.title.trim();
    const trimmedModule = form.module.trim();
    const trimmedDescription = form.description.trim();

    if (!trimmedTitle && !trimmedModule && !trimmedDescription) {
      setSuggestedTags([]);
      return;
    }

    const hasChanged =
      trimmedTitle !== lastFetchRef.current.title ||
      trimmedModule !== lastFetchRef.current.module ||
      trimmedDescription !== lastFetchRef.current.description;

    if (!forceRefresh && !hasChanged) return;

    lastFetchRef.current = {
      title: trimmedTitle,
      module: trimmedModule,
      description: trimmedDescription,
    };

    setLoadingTags(true);

    try {
      const token = localStorage.getItem('unilearn_token') || localStorage.getItem('token');
      const response = await axios.post(
        '/api/resources/suggest-tags',
        {
          title: trimmedTitle,
          module: trimmedModule,
          description: trimmedDescription,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          },
          timeout: 15000,
        }
      );

      const tags = Array.isArray(response.data.tags) ? response.data.tags : [];
      setSuggestedTags(tags);

      if (tags.length > 0 && !forceRefresh) {
        toast.success(`✨ ${tags.length} smart tags suggested!`, {
          icon: '🏷️',
          duration: 2000,
        });
      }
    } catch (error) {
      console.error('❌ Tag suggestion error:', error);
      setSuggestedTags([]);
    } finally {
      setLoadingTags(false);
    }
  }, [form.title, form.module, form.description]);

  useEffect(() => {
    if (tagDebounceRef.current) {
      clearTimeout(tagDebounceRef.current);
    }

    tagDebounceRef.current = setTimeout(() => {
      fetchTagSuggestions();
    }, 1500);

    return () => {
      if (tagDebounceRef.current) {
        clearTimeout(tagDebounceRef.current);
      }
    };
  }, [form.title, form.module, form.description]);

  const handleRefreshTags = () => {
    fetchTagSuggestions(true);
    toast.success('Refreshing tag suggestions...', { icon: '🔄' });
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // TAG MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════

  const addTag = (tag) => {
    if (form.tags.includes(tag)) {
      toast('Tag already added', { icon: 'ℹ️' });
      return;
    }
    if (form.tags.length >= MAX_TAGS) {
      toast.error(`Maximum ${MAX_TAGS} tags allowed.`);
      return;
    }
    set('tags', [...form.tags, tag]);
    toast.success(`Tag "${tag}" added!`, { icon: '🏷️' });
  };

  const removeTag = (tag) => {
    set('tags', form.tags.filter(t => t !== tag));
    toast.success(`Tag "${tag}" removed`);
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // FILE HANDLING
  // ═══════════════════════════════════════════════════════════════════════════

  const acceptFile = (f) => {
    const err = validateFile(f);
    setFileErr(err);
    if (!err) {
      setFile(f);
      toast.success('File uploaded!', { icon: '📄' });
    } else {
      toast.error(err);
    }
  };

  const onDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (dragCounter.current === 1) setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) setIsDragging(false);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) acceptFile(f);
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // ENHANCED FORM SUBMIT WITH BETTER ERROR HANDLING
  // ═══════════════════════════════════════════════════════════════════════════

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log('📤 Starting upload process...');
    console.log('Form data:', {
      title: form.title,
      module: form.module,
      faculty: form.faculty,
      type: form.type,
      isPremium: form.isPremium,
      price: form.price,
      tags: form.tags,
      fileSize: file?.size,
      fileName: file?.name,
    });

    // Validation checks
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }

    if (fileErr) {
      toast.error(fileErr);
      return;
    }

    if (!form.faculty) {
      toast.error('Please select a faculty.');
      return;
    }

    if (!form.title.trim()) {
      toast.error('Please enter a title.');
      return;
    }

    if (!form.module.trim()) {
      toast.error('Please enter a module code.');
      return;
    }

    // Validate module format
    if (!/^[A-Z]{2}[0-9]{4}$/.test(form.module)) {
      toast.error('Invalid module code format. Use 2 letters + 4 digits (e.g. CS3012)');
      return;
    }

    if (form.isPremium && (!form.price || parseFloat(form.price) <= 0)) {
      toast.error('Please enter a valid price for premium resources.');
      return;
    }

    // Check authentication
    const token = localStorage.getItem('unilearn_token') || localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to upload resources.');
      navigate('/login');
      return;
    }

    setLoading(true);
    setProgress(0);

    try {
      const data = new FormData();
      
      // Add all form fields
      data.append('title', form.title.trim());
      data.append('description', form.description.trim());
      data.append('type', form.type);
      data.append('faculty', form.faculty);
      data.append('year', form.year);
      data.append('semester', form.semester);
      data.append('module', form.module.trim().toUpperCase());
      data.append('isPremium', form.isPremium);
      data.append('price', form.isPremium ? form.price : '0');

      // Add tags
      form.tags.forEach(t => data.append('moduleTags', t));
      
      // Add file
      data.append('file', file);

      console.log('📦 Sending data to server...');

      const response = await axios.post('/api/resources', data, {
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
            console.log(`📊 Upload progress: ${percentCompleted}%`);
          }
        },
        timeout: 120000, // 2 minutes timeout
      });

      console.log('✅ Upload successful:', response.data);

      toast.success('🎉 Resource uploaded successfully! Pending admin approval.', {
        duration: 5000,
      });
      
      // Navigate after short delay
      setTimeout(() => {
        navigate('/resources');
      }, 1500);

    } catch (err) {
      console.error('❌ Upload error:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        code: err.code,
      });

      let errorMessage = 'Upload failed. Please try again.';

      if (err.code === 'ECONNABORTED') {
        errorMessage = 'Upload timeout. The file might be too large or connection is slow.';
      } else if (err.code === 'ERR_NETWORK') {
        errorMessage = 'Network error. Please check your internet connection and ensure the backend server is running.';
      } else if (err.response) {
        // Server responded with error
        switch (err.response.status) {
          case 400:
            errorMessage = err.response.data?.message || 'Invalid data provided. Please check all fields.';
            break;
          case 401:
            errorMessage = 'Session expired. Please login again.';
            setTimeout(() => navigate('/login'), 2000);
            break;
          case 403:
            errorMessage = 'You do not have permission to upload resources.';
            break;
          case 413:
            errorMessage = 'File is too large. Maximum size is 50MB.';
            break;
          case 500:
            errorMessage = 'Server error. Please try again later or contact support.';
            break;
          default:
            errorMessage = err.response.data?.message || `Upload failed with status ${err.response.status}`;
        }
      }

      toast.error(errorMessage, { duration: 5000 });
      setProgress(0);

    } finally {
      setLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  const dropClass = [
    'relative rounded-3xl border-2 border-dashed transition-all duration-500 cursor-pointer overflow-hidden',
    file
      ? 'border-violet-300 bg-gradient-to-br from-violet-50/50 via-fuchsia-50/30 to-pink-50/30'
      : fileErr
        ? 'border-rose-300 bg-rose-50/30'
        : isDragging
          ? 'border-violet-400 bg-gradient-to-br from-violet-50 via-fuchsia-50 to-pink-50 scale-[1.02]'
          : 'border-slate-300 hover:border-violet-300 hover:bg-gradient-to-br hover:from-violet-50/30 hover:to-fuchsia-50/20',
  ].join(' ');

  const hasContent = !!(form.title.trim() || form.module.trim() || form.description.trim());

  return (
    <>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 8s ease-in-out infinite; }
        .animate-slide-down { animation: slide-down 0.4s ease-out; }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
        {/* Hero Header */}
        <div className="relative overflow-hidden">
          <GradientOrbs />

          <div
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(139,92,246,0.06) 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="absolute top-20 right-[8%]">
            <FloatingBadge icon={Shield} title="Quality Assured" subtitle="Admin verified" delay={0} />
          </div>
          <div className="absolute bottom-24 right-[12%]">
            <FloatingBadge icon={Star} title="Earn Rewards" subtitle="Points & badges" delay={1} />
          </div>
          <div className="absolute top-32 left-[5%]">
            <FloatingBadge icon={TrendingUp} title="Build Rep" subtitle="Top contributor" delay={0.5} />
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 relative">
            <div className="text-center space-y-5">
              <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-violet-200/60 text-violet-700 text-sm font-semibold shadow-lg shadow-violet-500/10">
                <Sparkles size={16} className="text-amber-500 animate-pulse" />
                Share Knowledge, Earn Rewards
                <span className="flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-violet-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500" />
                </span>
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-black text-slate-900 tracking-tight leading-[1.1]">
                Upload
                <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
                  Resource
                </span>
              </h1>

              <p className="text-slate-500 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
                Share notes, past papers or slides with the community and
                <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                  {' '}earn contribution points
                </span>
              </p>

              <div className="flex items-center justify-center gap-6 pt-4">
                {[
                  { icon: Star, label: 'Earn Points' },
                  { icon: Award, label: 'Get Badges' },
                  { icon: TrendingUp, label: 'Build Rep' },
                ].map((b, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center">
                      <b.icon size={14} className="text-violet-600" />
                    </div>
                    <span className="text-slate-600 font-medium hidden sm:block">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Form */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-4 pb-20">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Section 1: Basic Details */}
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
                <div>
                  <label className="block text-slate-700 text-sm font-bold mb-2">
                    Title <span className="text-pink-500">*</span>
                  </label>
                  <input
                    className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                    placeholder="e.g. CS3012 Algorithm Design Past Paper 2023"
                    required
                    value={form.title}
                    onChange={e => set('title', e.target.value)}
                  />
                  <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <Sparkles size={10} className="text-violet-400" />
                    Tags will be automatically suggested as you type
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-slate-700 text-sm font-bold mb-2">
                    Description{' '}
                    <span className="text-slate-400 text-xs font-normal">(optional)</span>
                  </label>
                  <textarea
                    className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 h-32 resize-none focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
                    placeholder="Brief description of the resource content..."
                    value={form.description}
                    onChange={e => set('description', e.target.value)}
                  />
                  <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <Sparkles size={10} className="text-violet-400" />
                    Add more details to get better tag suggestions
                  </p>
                </div>

                {/* Type Selection */}
                <div>
                  <label className="block text-slate-700 text-sm font-bold mb-3">
                    Resource Type <span className="text-pink-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {TYPE_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => set('type', opt.value)}
                        className={`relative p-5 rounded-2xl border-2 text-center transition-all duration-300 ${
                          form.type === opt.value
                            ? 'border-violet-300 bg-violet-50 ring-2 ring-violet-400/30 shadow-lg'
                            : 'border-slate-200 bg-white hover:border-violet-200 hover:bg-violet-50/30 hover:shadow-md'
                        }`}
                      >
                        <span className="text-3xl block mb-2">{opt.icon}</span>
                        <span className={`text-sm font-bold block ${
                          form.type === opt.value ? 'text-slate-800' : 'text-slate-600'
                        }`}>
                          {opt.label}
                        </span>
                        {form.type === opt.value && (
                          <div className="absolute -top-2 -right-2">
                            <div className={`w-7 h-7 rounded-xl bg-gradient-to-br ${opt.gradient} flex items-center justify-center shadow-lg`}>
                              <CheckCircle size={14} className="text-white" />
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Faculty */}
                <div>
                  <label className="block text-slate-700 text-sm font-bold mb-2">
                    Faculty <span className="text-pink-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                      value={form.faculty}
                      onChange={e => set('faculty', e.target.value)}
                      required
                    >
                      <option value="">Select Faculty</option>
                      {FACULTIES.map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                    <ChevronDown size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Year, Semester, Module */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-700 text-sm font-bold mb-2">Year</label>
                    <div className="relative">
                      <select
                        className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                        value={form.year}
                        onChange={e => set('year', e.target.value)}
                      >
                        {[1, 2, 3, 4].map(y => (
                          <option key={y} value={y}>Year {y}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 text-sm font-bold mb-2">Semester</label>
                    <div className="relative">
                      <select
                        className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 appearance-none cursor-pointer"
                        value={form.semester}
                        onChange={e => set('semester', e.target.value)}
                      >
                        <option value="1">Sem 1</option>
                        <option value="2">Sem 2</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 text-sm font-bold mb-2">
                      Module <span className="text-pink-500">*</span>
                    </label>
                    <input
                      className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 uppercase font-mono tracking-widest"
                      placeholder="CS3012"
                      required
                      value={form.module}
                      onChange={e => {
                        const raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                        const letters = raw.slice(0, 2).replace(/[^A-Z]/g, '');
                        const digits = raw.slice(2).replace(/[^0-9]/g, '').slice(0, 4);
                        set('module', letters + digits);
                      }}
                      maxLength={6}
                    />
                    {form.module.length > 0 && (
                      <p className={`text-xs mt-1.5 ${
                        /^[A-Z]{2}[0-9]{4}$/.test(form.module)
                          ? 'text-emerald-500'
                          : 'text-amber-500'
                      }`}>
                        {/^[A-Z]{2}[0-9]{4}$/.test(form.module)
                          ? '✓ Valid module code'
                          : `Format: 2 letters + 4 digits (e.g. CS3012) — ${
                              form.module.length < 2
                                ? `${2 - form.module.length} letter(s) needed`
                                : form.module.length < 6
                                ? `${6 - form.module.length} digit(s) needed`
                                : 'Invalid format'
                            }`
                        }
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Smart Tags */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-xl shadow-fuchsia-500/5 overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100 bg-gradient-to-r from-fuchsia-50/50 via-pink-50/30 to-transparent">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
                    <Zap size={22} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-slate-800 text-lg">Smart Tags</h2>
                    <p className="text-slate-400 text-sm">AI-powered tag suggestions</p>
                  </div>
                </div>
              </div>

              <div className="p-8">
                <SmartTagSection
                  selectedTags={form.tags}
                  suggestedTags={suggestedTags}
                  loadingTags={loadingTags}
                  onAdd={addTag}
                  onRemove={removeTag}
                  onRefresh={handleRefreshTags}
                  hasContent={hasContent}
                />
              </div>
            </div>

            {/* Section 3: Premium Toggle */}
            <div className={`rounded-3xl border-2 overflow-hidden transition-all duration-500 ${
              form.isPremium
                ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-orange-50/50 to-yellow-50/30 shadow-2xl shadow-amber-500/20'
                : 'border-slate-200/60 bg-white/80 backdrop-blur-sm shadow-xl shadow-violet-500/5'
            }`}>
              <div className="p-8 space-y-5">
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => {
                      set('isPremium', !form.isPremium);
                      if (form.isPremium) set('price', '');
                    }}
                    className={`relative w-14 h-8 rounded-full transition-all duration-500 shrink-0 ${
                      form.isPremium
                        ? 'bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 shadow-lg shadow-amber-500/30'
                        : 'bg-slate-200 hover:bg-slate-300'
                    }`}
                  >
                    <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-500 flex items-center justify-center ${
                      form.isPremium ? 'left-7' : 'left-1'
                    }`}>
                      {form.isPremium && <Crown size={12} className="text-amber-500" />}
                    </div>
                  </button>

                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                      form.isPremium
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
                    <div>
                      <label className="block text-amber-800 text-sm font-bold mb-2">
                        Price (LKR) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10000"
                        className="w-full py-3.5 px-5 text-sm rounded-2xl border-2 border-amber-200 bg-white text-slate-800 placeholder-slate-400 focus:border-amber-400 focus:outline-none focus:ring-4 focus:ring-amber-500/10 transition-all duration-300"
                        placeholder="e.g. 500"
                        value={form.price}
                        onChange={e => set('price', e.target.value)}
                        required={form.isPremium}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Section 4: File Upload */}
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
                  className={dropClass}
                  onDragEnter={onDragEnter}
                  onDragLeave={onDragLeave}
                  onDragOver={onDragOver}
                  onDrop={onDrop}
                  onClick={() => !file && inputRef.current?.click()}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    accept={ALLOWED_EXTS.join(',')}
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) acceptFile(f);
                      e.target.value = '';
                    }}
                  />

                  {!file ? (
                    <div className="py-12 px-6 text-center pointer-events-none">
                      <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-violet-100 via-fuchsia-100 to-pink-100 border-2 border-dashed border-violet-300 flex items-center justify-center transition-all duration-300 mb-4">
                        <Upload size={32} className="text-violet-400" />
                      </div>
                      {isDragging ? (
                        <p className="text-violet-600 font-bold text-lg">Drop your file here</p>
                      ) : (
                        <>
                          <p className="text-slate-700 font-bold text-lg">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600">
                              Click to upload
                            </span>
                            {' '}or drag & drop
                          </p>
                          <p className="text-slate-400 mt-2">Supports PDF, DOC, DOCX, PPT, PPTX, JPG, PNG</p>
                          <p className="text-slate-300 text-sm mt-1">Maximum file size: 50MB</p>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="py-4 px-5 flex items-center gap-4">
                      <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-600 rounded-2xl flex items-center justify-center text-3xl shadow-xl shrink-0">
                        {fileIcon(file.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-900 font-bold text-sm truncate">{file.name}</p>
                        <p className="text-slate-500 text-xs mt-1">{fmtSize(file.size)}</p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <CheckCircle size={12} className="text-emerald-500" />
                          <span className="text-emerald-600 text-xs font-semibold">Ready to upload</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setFile(null);
                          setFileErr('');
                        }}
                        className="shrink-0 p-2 rounded-xl hover:bg-rose-100 text-slate-400 hover:text-rose-500 transition-all"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </div>
                {fileErr && (
                  <div className="flex items-center gap-2 mt-4 text-rose-600 text-sm">
                    <AlertCircle size={14} />
                    <span>{fileErr}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {loading && progress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-violet-600">
                  <span className="flex items-center gap-2">
                    <Loader size={14} className="animate-spin" />
                    Uploading...
                  </span>
                  <span className="font-bold">{progress}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 rounded-full transition-all duration-300 relative overflow-hidden"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 animate-shimmer" />
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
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

              <button
                type="submit"
                disabled={loading}
                className={`group relative w-full py-5 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 transition-all duration-500 overflow-hidden ${
                  loading
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-2xl shadow-violet-500/30 hover:shadow-3xl hover:shadow-violet-500/40 hover:-translate-y-1'
                }`}
              >
                {!loading && <div className="absolute inset-0 animate-shimmer" />}
                {loading ? (
                  <>
                    <Loader size={22} className="animate-spin" />
                    Uploading {progress}%
                  </>
                ) : (
                  <>
                    <Upload size={20} />
                    Upload Resource
                    <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}