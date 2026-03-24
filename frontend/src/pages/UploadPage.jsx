import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Upload, Tag, X, FileText, CheckCircle,
  AlertCircle, Info, Loader
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────
const FACULTIES    = ['Computing','Engineering','Science','Business','Medicine','Law','Arts & Humanities','Education'];
const ALLOWED_EXTS = ['.pdf','.doc','.docx','.ppt','.pptx','.jpg','.jpeg','.png'];
const ALLOWED_MIME = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg','image/png',
];
const MAX_FILE_MB   = 50;
const MIN_TITLE     = 10;
const MAX_TITLE     = 150;
const MAX_DESC      = 500;
const MIN_DESC      = 20;
const MODULE_REGEX  = /^[A-Za-z]{2}\d{4}$/;
const MAX_PRICE     = 10000;
const MIN_PRICE     = 1;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmtSize = (b) => {
  if (b < 1024)          return `${b} B`;
  if (b < 1024 * 1024)   return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
};

const fileIcon = (name = '') => {
  const ext = name.split('.').pop()?.toLowerCase();
  return { pdf:'📄', doc:'📝', docx:'📝', ppt:'📊', pptx:'📊', jpg:'🖼️', jpeg:'🖼️', png:'🖼️' }[ext] || '📎';
};

// ─── Per-field validation helpers ─────────────────────────────────────────────
const validateFile = (f) => {
  if (!f) return '';
  const ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXTS.includes(ext))
    return `File type "${ext}" not allowed. Accepted: ${ALLOWED_EXTS.join(', ')}`;
  if (!ALLOWED_MIME.includes(f.type) && f.type !== '')   // some browsers don't send MIME
    return `Invalid file content detected. Please upload a genuine ${ext} file.`;
  if (f.size > MAX_FILE_MB * 1024 * 1024)
    return `File is too large (${fmtSize(f.size)}). Maximum size is ${MAX_FILE_MB} MB.`;
  if (f.size === 0)
    return 'File appears to be empty.';
  return '';
};

const validateTitle = (v) => {
  const s = v.trim();
  if (!s)                  return 'Title is required.';
  if (s.length < MIN_TITLE) return `Title must be at least ${MIN_TITLE} characters.`;
  if (s.length > MAX_TITLE) return `Title must not exceed ${MAX_TITLE} characters.`;
  if (/^[^a-zA-Z]+$/.test(s)) return 'Title must contain at least one letter.';
  return '';
};

const validateDescription = (v) => {
  const s = (v || '').trim();
  if (!s) return '';                    // optional
  if (s.length < MIN_DESC) return `If provided, description must be at least ${MIN_DESC} characters.`;
  if (s.length > MAX_DESC) return `Description must not exceed ${MAX_DESC} characters.`;
  return '';
};



// ...

const validateModule = (v) => {
  const s = (v || '').trim();
  if (!s) return 'Module code is required.';
  if (!MODULE_REGEX.test(s))
    return 'Module must be 2–4 letters followed by exactly 4 digits (e.g. CS3012, EE2301).';
  return '';
};

const validateFaculty = (v) => (!v ? 'Please select a faculty.' : '');

const validatePrice = (price, isPremium) => {
  if (!isPremium) return '';
  if (!price && price !== 0) return 'Price is required for premium resources.';
  const p = Number(price);
  if (isNaN(p) || !Number.isInteger(p)) return 'Price must be a whole number.';
  if (p < MIN_PRICE) return `Price must be at least LKR ${MIN_PRICE}.`;
  if (p > MAX_PRICE) return `Price must not exceed LKR ${MAX_PRICE}.`;
  return '';
};

// ─── CharCounter component ────────────────────────────────────────────────────
const CharCount = ({ current, min, max }) => {
  const pct     = (current / max) * 100;
  const nearMax = pct >= 90;
  const atMin   = current > 0 && current < min;
  return (
    <span className={`text-xs ml-auto ${nearMax ? 'text-rose-500' : atMin ? 'text-amber-500' : 'text-green-400'}`}>
      {current}/{max}
    </span>
  );
};

// ─── FieldError component ─────────────────────────────────────────────────────
const FieldError = ({ msg }) => msg ? (
  <p className="flex items-center gap-1 text-rose-500 text-xs mt-1">
    <AlertCircle size={11} /> {msg}
  </p>
) : null;

// ─── FieldOk component ───────────────────────────────────────────────────────
const FieldOk = ({ show }) => show ? (
  <CheckCircle size={14} className="text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
) : null;

// ─── Main Component ───────────────────────────────────────────────────────────
export default function UploadPage() {
  const navigate = useNavigate();

  // ── File state ──
  const [file, setFile]         = useState(null);
  const [fileErr, setFileErr]   = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter             = useRef(0);
  const inputRef                = useRef(null);
  const lastFileName            = useRef('');   // duplicate file guard

  // ── Form state ──
  const [form, setForm] = useState({
    title:'', description:'', type:'lecture_note',
    faculty:'', year:'1', semester:'1',
    module:'', isPremium:false, price:'', tags:[],
  });

  // ── Per-field touched & error state ──
  const [touched, setTouched] = useState({});
  const [errors,  setErrors]  = useState({});

  // ── UI state ──
  const [loading,   setLoading]   = useState(false);
  const [progress,  setProgress]  = useState(0);
  const [submitCooldown, setSubmitCooldown] = useState(false);
  const [suggestedTags,  setSuggestedTags]  = useState([]);

  // ── Touch a field ──
  const touch = (field) => setTouched(t => ({ ...t, [field]: true }));

  // ── Validate one field ──
  const validateField = useCallback((field, value, formOverride) => {
    const f = formOverride || form;
    let err = '';
    switch (field) {
      case 'file':        err = validateFile(value);                        break;
      case 'title':       err = validateTitle(value);                       break;
      case 'description': err = validateDescription(value);                 break;
      case 'module':      err = validateModule(value);                      break;
      case 'faculty':     err = validateFaculty(value);                     break;
      case 'price':       err = validatePrice(value, f.isPremium);          break;
      default: break;
    }
    setErrors(e => ({ ...e, [field]: err }));
    return err;
  }, [form]);

  // ── Validate all fields at once, return true if clean ──
  const validateAll = () => {
    const errs = {
      file:        validateFile(file),
      title:       validateTitle(form.title),
      description: validateDescription(form.description),
      module:      validateModule(form.module),
      faculty:     validateFaculty(form.faculty),
      price:       validatePrice(form.price, form.isPremium),
    };
    setErrors(errs);
    setTouched({ file:true, title:true, description:true, module:true, faculty:true, price:true });
    return !Object.values(errs).some(Boolean);
  };

  // ── File handling ──
  const acceptFile = (f) => {
    // Duplicate guard — same filename selected twice
    if (f.name === lastFileName.current && file) {
      toast('Same file already selected.', { icon: 'ℹ️' });
      return;
    }
    const err = validateFile(f);
    setFileErr(err);
    setErrors(e => ({ ...e, file: err }));
    setTouched(t => ({ ...t, file: true }));
    if (!err) {
      setFile(f);
      lastFileName.current = f.name;
    }
  };

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setFileErr('');
    setErrors(e2 => ({ ...e2, file: '' }));
    lastFileName.current = '';
    if (inputRef.current) inputRef.current.value = '';
  };

  // ── Drag events ──
  const onDragEnter = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current += 1;
    if (dragCounter.current === 1) setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current = 0;
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) acceptFile(dropped);
  }, [file]); // eslint-disable-line

  // ── Smart tag fetch ──
  const fetchTags = async () => {
    if (!form.title && !form.module) return;
    try {
      const res = await axios.post('/api/resources/suggest-tags', {
        title: form.title, module: form.module, description: form.description,
      });
      setSuggestedTags(res.data.tags);
    } catch {}
  };

  const addTag    = (t) => { if (!form.tags.includes(t)) setForm(f => ({ ...f, tags:[...f.tags,t] })); };
  const removeTag = (t) => setForm(f => ({ ...f, tags: f.tags.filter(x => x !== t) }));
  const set       = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // ── Submit ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) {
      toast.error('Please fix the errors before submitting.');
      return;
    }
    if (submitCooldown) return;

    setLoading(true);
    setProgress(0);

    try {
      const data = new FormData();
      data.append('title',       form.title.trim());
      data.append('description', form.description.trim());
      data.append('type',        form.type);
      data.append('faculty',     form.faculty);
      data.append('year',        form.year);
      data.append('semester',    form.semester);
      data.append('module',      form.module.trim().toUpperCase());
      data.append('isPremium',   form.isPremium);
      data.append('price',       form.price || '0');
      data.append('file',        file);

      await axios.post('/api/resources', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => {
          if (ev.total) setProgress(Math.round((ev.loaded * 100) / ev.total));
        },
      });

      toast.success('Resource uploaded! Pending admin approval.');
      navigate('/resources');
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed. Please try again.';
      toast.error(msg);

      // If server returned multiple errors, show the first extra one too
      const errs = err.response?.data?.errors;
      if (errs?.length > 1) toast.error(errs[1], { duration: 4000 });

      // Cooldown to prevent spam
      setSubmitCooldown(true);
      setTimeout(() => setSubmitCooldown(false), 4000);
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  // ─── Drop-zone style ──────────────────────────────────────────────────────
  const dropClass = [
    'relative rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer',
    file     ? 'border-teal-400 bg-teal-50'
    : fileErr && touched.file ? 'border-rose-300 bg-rose-50/40'
    : isDragging ? 'border-teal-500 bg-teal-50 scale-[1.01]'
    : 'border-green-300 bg-white hover:border-teal-400 hover:bg-green-50',
  ].join(' ');

  // ─── Form completeness indicator ─────────────────────────────────────────
  const steps = [
    { label: 'File',    done: !!file && !fileErr },
    { label: 'Title',   done: !validateTitle(form.title) },
    { label: 'Module',  done: !validateModule(form.module) },
    { label: 'Faculty', done: !validateFaculty(form.faculty) },
    { label: 'Price',   done: !form.isPremium || !validatePrice(form.price, true) },
  ];
  const completedSteps = steps.filter(s => s.done).length;
  const pct = Math.round((completedSteps / steps.length) * 100);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="card p-8 space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-display font-bold text-green-900">Upload Resource</h1>
          <p className="text-green-600 mt-1 text-sm">Share notes, past papers or slides with the community</p>
        </div>

        {/* Progress indicator */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-green-600">
            <span>{completedSteps} of {steps.length} required fields complete</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 bg-green-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-500 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex gap-3 flex-wrap pt-0.5">
            {steps.map(s => (
              <span key={s.label} className={`flex items-center gap-1 text-xs ${s.done ? 'text-emerald-600' : 'text-green-400'}`}>
                {s.done
                  ? <CheckCircle size={11} />
                  : <div className="w-2.5 h-2.5 rounded-full border border-green-300" />
                }
                {s.label}
              </span>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>

          {/* ── Drop zone ── */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-green-800 text-sm font-medium">File *</label>
              <span className="text-green-400 text-xs">
                {ALLOWED_EXTS.join(' ')} · max {MAX_FILE_MB} MB
              </span>
            </div>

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
                onChange={e => { const f = e.target.files?.[0]; if (f) acceptFile(f); e.target.value = ''; }}
              />

              {/* Empty / dragging */}
              {!file && (
                <div className="py-10 px-6 text-center pointer-events-none">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 transition-all
                    ${isDragging ? 'bg-teal-100' : touched.file && fileErr ? 'bg-rose-100' : 'bg-green-100'}`}>
                    <Upload size={26} className={isDragging ? 'text-teal-600' : touched.file && fileErr ? 'text-rose-400' : 'text-green-400'} />
                  </div>
                  {isDragging ? (
                    <p className="text-teal-600 font-medium">Drop your file here</p>
                  ) : (
                    <>
                      <p className="text-green-700 font-medium">Drag &amp; drop your file here</p>
                      <p className="text-green-400 text-sm mt-0.5">or</p>
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); inputRef.current?.click(); }}
                        className="mt-2 px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium transition-all pointer-events-auto">
                        Browse Files
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* File selected */}
              {file && (
                <div className="py-4 px-5 flex items-center gap-4">
                  <div className="w-11 h-11 bg-teal-100 rounded-xl flex items-center justify-center text-2xl shrink-0">
                    {fileIcon(file.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-green-900 font-medium text-sm truncate">{file.name}</p>
                    <p className="text-green-500 text-xs mt-0.5">{fmtSize(file.size)}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <CheckCircle size={11} className="text-emerald-500" />
                      <span className="text-emerald-600 text-xs">Ready to upload</span>
                    </div>
                  </div>
                  <button
                    type="button" onClick={removeFile}
                    className="shrink-0 p-1.5 rounded-lg hover:bg-rose-100 text-green-400 hover:text-rose-500 transition-all">
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
            <FieldError msg={touched.file ? fileErr : ''} />
          </div>

          {/* ── Title ── */}
          <div>
            <div className="flex items-center mb-1.5">
              <label className="block text-green-800 text-sm font-medium">Title *</label>
              <CharCount current={form.title.length} min={MIN_TITLE} max={MAX_TITLE} />
            </div>
            <div className="relative">
              <input
                className={`input pr-8 ${touched.title && errors.title ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-200' : touched.title && !errors.title ? 'border-emerald-300' : ''}`}
                placeholder="e.g. CS3012 Algorithm Design Past Paper 2023"
                maxLength={MAX_TITLE}
                value={form.title}
                onChange={e => { set('title', e.target.value); if (touched.title) validateField('title', e.target.value); }}
                onBlur={() => { touch('title'); validateField('title', form.title); fetchTags(); }}
              />
              <FieldOk show={touched.title && !errors.title && form.title.length >= MIN_TITLE} />
            </div>
            <FieldError msg={touched.title ? errors.title : ''} />
          </div>

          {/* ── Description ── */}
          <div>
            <div className="flex items-center mb-1.5">
              <label className="block text-green-800 text-sm font-medium">
                Description <span className="text-green-500 font-normal">(optional)</span>
              </label>
              <CharCount current={(form.description || '').length} min={MIN_DESC} max={MAX_DESC} />
            </div>
            <textarea
              className={`input h-24 resize-none ${touched.description && errors.description ? 'border-rose-300' : touched.description && form.description && !errors.description ? 'border-emerald-300' : ''}`}
              placeholder={`Brief description — leave blank or write at least ${MIN_DESC} characters...`}
              maxLength={MAX_DESC}
              value={form.description}
              onChange={e => { set('description', e.target.value); if (touched.description) validateField('description', e.target.value); }}
              onBlur={() => { touch('description'); validateField('description', form.description); }}
            />
            <FieldError msg={touched.description ? errors.description : ''} />
          </div>

          {/* ── Type + Faculty ── */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Type *</label>
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="lecture_note">Lecture Note</option>
                <option value="past_paper">Past Paper</option>
                <option value="slide">Slide</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Faculty *</label>
              <select
                className={`input ${touched.faculty && errors.faculty ? 'border-rose-300' : touched.faculty && !errors.faculty ? 'border-emerald-300' : ''}`}
                value={form.faculty}
                onChange={e => { set('faculty', e.target.value); touch('faculty'); validateField('faculty', e.target.value); }}
                onBlur={() => { touch('faculty'); validateField('faculty', form.faculty); }}
              >
                <option value="">Select Faculty</option>
                {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
              <FieldError msg={touched.faculty ? errors.faculty : ''} />
            </div>
          </div>

          {/* ── Year + Semester + Module ── */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Year</label>
              <select className="input" value={form.year} onChange={e => set('year', e.target.value)}>
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Semester</label>
              <select className="input" value={form.semester} onChange={e => set('semester', e.target.value)}>
                <option value="1">Sem 1</option>
                <option value="2">Sem 2</option>
              </select>
            </div>
            <div>
  <label className="block text-green-800 text-sm font-medium mb-1.5">Module *</label>
  <div className="relative">
    <input
      className={`input uppercase ${touched.module && errors.module ? 'border-rose-300' : touched.module && !errors.module ? 'border-emerald-300' : ''}`}
      placeholder="CS3012"
      value={form.module}
      onChange={e => {
        const raw = e.target.value.toUpperCase();

        // Allow only letters + digits
        const cleaned = raw.replace(/[^A-Z0-9]/g, "");

        // Extract up to 4 LETTERS
        const letters = cleaned.match(/^[A-Z]{0,4}/)?.[0] || "";

        // Extract up to 4 DIGITS AFTER letters
        const digits = cleaned
          .slice(letters.length)
          .replace(/\D/g, "")
          .slice(0, 4);

        const finalValue = letters + digits;

        set("module", finalValue);

        if (touched.module) validateField("module", finalValue);
      }}
      onBlur={() => {
        touch("module");
        validateField("module", form.module);
        fetchTags();
      }}
    />
    <FieldOk show={touched.module && !errors.module && !!form.module} />
  </div>
  <FieldError msg={touched.module ? errors.module : ''} />
</div>
``
          </div>

          {/* Module format hint */}
          {!touched.module && (
            <p className="flex items-center gap-1 text-green-400 text-xs -mt-3">
              <Info size={4} /> Module code format: 2–4 letters + 3–5 digits, e.g. CS3012 or EE2301
            </p>
          )}

          {/* ── Smart Tags ── */}
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5 flex items-center gap-1.5">
              <Tag size={13} /> Module Tags
              <span className="text-green-500 font-normal">(auto-suggested)</span>
            </label>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {form.tags.map(t => (
                  <span key={t} className="badge bg-teal-50 text-teal-700 border border-teal-200 flex items-center gap-1">
                    {t}
                    <button type="button" onClick={() => removeTag(t)} className="hover:text-rose-500 transition-colors">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {suggestedTags.filter(t => !form.tags.includes(t)).length > 0 && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-xl space-y-2">
                <p className="text-xs text-green-600 font-medium">Suggested — click to add:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTags.filter(t => !form.tags.includes(t)).map(t => (
                    <button key={t} type="button" onClick={() => addTag(t)}
                      className="badge bg-white border border-green-200 text-green-700 hover:bg-teal-50 hover:border-teal-300 cursor-pointer transition-all">
                      + {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Premium toggle ── */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPremium}
                onChange={e => {
                  set('isPremium', e.target.checked);
                  if (!e.target.checked) {
                    set('price', '');
                    setErrors(err => ({ ...err, price: '' }));
                  }
                }}
                className="w-4 h-4 rounded accent-teal-600"
              />
              <div>
                <span className="text-green-800 font-medium text-sm">Mark as Premium</span>
                <p className="text-amber-600 text-xs mt-0.5">Students must purchase to download</p>
              </div>
            </label>
            {form.isPremium && (
              <div>
                <div className="flex items-center mb-1">
                  <label className="block text-amber-700 text-sm font-medium">
                    Price (LKR) * <span className="font-normal text-amber-500">LKR {MIN_PRICE}–{MAX_PRICE.toLocaleString()}</span>
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min={MIN_PRICE}
                    max={MAX_PRICE}
                    step="1"
                    className={`input border-amber-200 focus:border-amber-400 ${touched.price && errors.price ? 'border-rose-300' : touched.price && !errors.price && form.price ? 'border-emerald-300' : ''}`}
                    placeholder="e.g. 500"
                    value={form.price}
                    onChange={e => {
                      set('price', e.target.value);
                      if (touched.price) validateField('price', e.target.value, { ...form, isPremium: true });
                    }}
                    onBlur={() => { touch('price'); validateField('price', form.price, { ...form, isPremium: true }); }}
                  />
                  <FieldOk show={touched.price && !errors.price && !!form.price} />
                </div>
                <FieldError msg={touched.price ? errors.price : ''} />
              </div>
            )}
          </div>

          {/* ── Upload progress ── */}
          {loading && progress > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-green-600">
                <span className="flex items-center gap-1"><Loader size={11} className="animate-spin" /> Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-green-100 rounded-full overflow-hidden">
                <div className="h-full bg-teal-600 rounded-full transition-all duration-300" style={{ width:`${progress}%` }} />
              </div>
            </div>
          )}

          {/* ── Submit ── */}
          <button
            type="submit"
            disabled={loading || submitCooldown}
            className="btn-primary w-full py-3 text-base font-medium flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? <><Loader size={16} className="animate-spin" /> Uploading {progress}%</>
              : submitCooldown
              ? 'Please wait...'
              : <><Upload size={16} /> Upload Resource</>
            }
          </button>

          {submitCooldown && (
            <p className="text-center text-amber-600 text-xs">
              Waiting a moment before allowing re-submission...
            </p>
          )}

        </form>
      </div>
    </div>
  );
}
