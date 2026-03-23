import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Upload, Tag, X } from 'lucide-react';

const faculties = ['Engineering','Science','Business','Medicine','Arts & Humanities','Law','Computing','Education'];

export default function UploadPage() {
  const navigate = useNavigate();
  const [loading, setLoading]           = useState(false);
  const [suggestedTags, setSuggestedTags] = useState([]);
  const [file, setFile]                 = useState(null);
  const [form, setForm] = useState({
    title:'', description:'', type:'lecture_note', faculty:'', year:'1',
    semester:'1', module:'', isPremium:false, price:'', tags:[],
  });

  const fetchTags = async () => {
    if (!form.title && !form.module) return;
    try {
      const res = await axios.post('/api/resources/suggest-tags', { title:form.title, module:form.module, description:form.description });
      setSuggestedTags(res.data.tags);
    } catch {}
  };

  const addTag    = (tag) => { if (!form.tags.includes(tag)) setForm(f => ({ ...f, tags:[...f.tags,tag] })); };
  const removeTag = (tag) => setForm(f => ({ ...f, tags:f.tags.filter(t=>t!==tag) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a file'); return; }
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k,v]) => { if (k!=='tags'&&k!=='isPremium') data.append(k,v); });
      data.append('isPremium', form.isPremium);
      data.append('file', file);
      await axios.post('/api/resources', data, { headers:{'Content-Type':'multipart/form-data'} });
      toast.success('Resource uploaded! Pending admin approval.');
      navigate('/resources');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="card p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-green-900">Upload Resource</h1>
          <p className="text-green-600 mt-1">Share notes, past papers or slides with the community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Title *</label>
            <input className="input" placeholder="e.g. CS3012 Algorithm Design Past Paper 2023" required
              value={form.title} onChange={e => setForm({...form,title:e.target.value})} onBlur={fetchTags} />
          </div>

          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">Description</label>
            <textarea className="input h-24 resize-none" placeholder="Brief description..."
              value={form.description} onChange={e => setForm({...form,description:e.target.value})} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Type *</label>
              <select className="input" value={form.type} onChange={e => setForm({...form,type:e.target.value})}>
                <option value="lecture_note">Lecture Note</option>
                <option value="past_paper">Past Paper</option>
                <option value="slide">Slide</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Faculty *</label>
              <select className="input" value={form.faculty} onChange={e => setForm({...form,faculty:e.target.value})} required>
                <option value="">Select Faculty</option>
                {faculties.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Year</label>
              <select className="input" value={form.year} onChange={e => setForm({...form,year:e.target.value})}>
                {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Semester</label>
              <select className="input" value={form.semester} onChange={e => setForm({...form,semester:e.target.value})}>
                <option value="1">Sem 1</option>
                <option value="2">Sem 2</option>
              </select>
            </div>
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">Module *</label>
              <input className="input" placeholder="CS3012" required
                value={form.module} onChange={e => setForm({...form,module:e.target.value})} onBlur={fetchTags} />
            </div>
          </div>

          {/* Smart Tags */}
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5 flex items-center gap-1.5">
              <Tag size={13} /> Module Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {form.tags.map(t => (
                <span key={t} className="badge bg-teal-50 text-teal-700 border border-teal-200 flex items-center gap-1">
                  {t} <button type="button" onClick={() => removeTag(t)} className="hover:text-rose-500"><X size={10} /></button>
                </span>
              ))}
            </div>
            {suggestedTags.length > 0 && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-xl space-y-2">
                <p className="text-xs text-green-600">Suggested tags (click to add):</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTags.filter(t => !form.tags.includes(t)).map(t => (
                    <button key={t} type="button" onClick={() => addTag(t)}
                      className="badge bg-white border border-green-200 text-green-700 hover:bg-teal-50 hover:border-teal-300 cursor-pointer transition-all">
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Premium toggle */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.isPremium} onChange={e => setForm({...form,isPremium:e.target.checked})}
                className="w-4 h-4 rounded accent-teal-600" />
              <span className="text-green-800 font-medium">Mark as Premium</span>
            </label>
            {form.isPremium && (
              <div>
                <label className="block text-amber-700 text-sm mb-1">Price (LKR)</label>
                <input type="number" className="input border-amber-200 focus:border-amber-400"
                  placeholder="e.g. 500" min="0"
                  value={form.price} onChange={e => setForm({...form,price:e.target.value})} />
              </div>
            )}
          </div>

          {/* File */}
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">File *</label>
            <label className="block border-2 border-dashed border-green-300 rounded-xl p-8 text-center cursor-pointer hover:border-teal-400 hover:bg-green-50 transition-all">
              <Upload size={24} className="mx-auto mb-2 text-green-400" />
              {file ? (
                <div>
                  <p className="text-green-800 font-medium">{file.name}</p>
                  <p className="text-green-500 text-sm">{(file.size/1024/1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div>
                  <p className="text-green-600">Click to upload or drag &amp; drop</p>
                  <p className="text-green-400 text-sm mt-1">PDF, DOC, DOCX, PPT, PPTX, JPG, PNG (max 50MB)</p>
                </div>
              )}
              <input type="file" className="hidden" onChange={e => setFile(e.target.files[0])}
                accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png" />
            </label>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-medium flex items-center justify-center gap-2">
            <Upload size={16} /> {loading ? 'Uploading...' : 'Upload Resource'}
          </button>
        </form>
      </div>
    </div>
  );
}
