import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { MessageSquare, AlertCircle } from 'lucide-react';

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

export default function AskQuestionPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [pendingForm, setPendingForm] = useState(null);

  const [form, setForm] = useState({
    title: '',
    content: '',
    module: '',
    faculty: '',
    year: '1',
    questionType: 'essay',
    mcqOptions: ['', '', '', ''],
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    const moduleRegex = /^[A-Z][A-Za-z0-9]{5}$/;

    if (!form.title.trim()) {
      newErrors.title = 'Question title is required';
    } else if (form.title.trim().length < 10) {
      newErrors.title = 'Title must be at least 10 characters';
    }

    if (!form.content.trim()) {
      newErrors.content = 'Question details are required';
    } else if (form.content.trim().length < 20) {
      newErrors.content = 'Question details must be at least 20 characters';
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

    if (form.questionType === 'mcq') {
      const cleanOptions = form.mcqOptions.map((opt) => opt.trim());

      if (cleanOptions.some((opt) => !opt)) {
        newErrors.mcqOptions = 'All 4 MCQ answers are required';
      } else {
        const uniqueOptions = new Set(
          cleanOptions.map((opt) => opt.toLowerCase())
        );
        if (uniqueOptions.size !== 4) {
          newErrors.mcqOptions = 'All 4 MCQ answers must be different';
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
      [name]: name === 'module' ? value.toUpperCase() : value,
      ...(name === 'questionType' && value === 'essay'
        ? { mcqOptions: ['', '', '', ''] }
        : {}),
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));

    if (name === 'questionType') {
      setErrors((prev) => ({
        ...prev,
        mcqOptions: '',
      }));
    }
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

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the form errors');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        module: form.module.trim(),
        faculty: form.faculty,
        year: form.year,
        questionType: form.questionType,
        mcqOptions:
          form.questionType === 'mcq'
            ? form.mcqOptions.map((opt) => opt.trim())
            : [],
      };

      const res = await axios.post('/api/questions', payload);

      if (res.data.hasSimilar) {
        setSimilar(res.data.similar);
        setPendingForm(payload);
        setLoading(false);
        return;
      }

      toast.success(res.data.message || 'Question posted! +5 points');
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
      const res = await axios.post('/api/questions/force', pendingForm);
      toast.success(res.data.message || 'Question posted! +5 points');
      navigate(`/questions/${res.data.question._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="card p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-green-900">
            Ask a Question
          </h1>
          <p className="text-green-600 mt-1">
            Be specific and detailed for better answers. +5 points on post.
          </p>
        </div>

        {similar.length > 0 && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
            <p className="text-amber-700 font-medium flex items-center gap-2">
              <AlertCircle size={16} /> Similar questions found. Check these
              first:
            </p>

            {similar.map((q) => (
              <Link
                key={q._id}
                to={`/questions/${q._id}`}
                className="block text-teal-600 hover:text-teal-700 text-sm underline"
              >
                {q.title}
              </Link>
            ))}

            <div className="flex gap-3 pt-1">
              <button
                onClick={handleForce}
                disabled={loading}
                className="btn-primary text-sm py-2"
                type="button"
              >
                Post Anyway
              </button>

              <button
                onClick={() => setSimilar([])}
                className="btn-secondary text-sm py-2"
                type="button"
              >
                Edit Question
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">
              Question Title *
            </label>
            <input
              className="input w-full"
              placeholder="e.g. How does dynamic programming differ from greedy algorithms?"
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
            />
            <p className="text-xs mt-1 text-green-500">
              {form.title.trim().length}/10 minimum characters
            </p>
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">
              Question Type *
            </label>
            <select
              name="questionType"
              className="input w-full"
              value={form.questionType}
              onChange={handleChange}
            >
              <option value="essay">Essay</option>
              <option value="mcq">MCQ</option>
            </select>
            {errors.questionType && (
              <p className="text-red-500 text-sm mt-1">{errors.questionType}</p>
            )}
          </div>

          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">
              Details *
            </label>
            <textarea
              className="input w-full h-40 resize-none"
              placeholder={
                form.questionType === 'essay'
                  ? 'Explain your question in detail...'
                  : 'Write your MCQ question clearly...'
              }
              value={form.content}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, content: e.target.value }))
              }
            />
            <p className="text-xs mt-1 text-green-500">
              {form.content.trim().length}/20 minimum characters
            </p>
            {errors.content && (
              <p className="text-red-500 text-sm mt-1">{errors.content}</p>
            )}
          </div>

          {form.questionType === 'mcq' && (
            <div className="space-y-3">
              <label className="block text-green-800 text-sm font-medium mb-1.5">
                MCQ Answers *
              </label>

              {form.mcqOptions.map((option, index) => (
                <input
                  key={index}
                  className="input w-full"
                  type="text"
                  placeholder={`Answer ${index + 1}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                />
              ))}

              {errors.mcqOptions && (
                <p className="text-red-500 text-sm">{errors.mcqOptions}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">
                Module *
              </label>
              <input
                name="module"
                className="input w-full uppercase"
                placeholder="IT3030"
                maxLength={6}
                value={form.module}
                onChange={handleChange}
              />
              {errors.module && (
                <p className="text-red-500 text-sm mt-1">{errors.module}</p>
              )}
            </div>

            <div>
              <label className="block text-green-800 text-sm font-medium mb-1.5">
                Faculty
              </label>
              <select
                name="faculty"
                className="input w-full"
                value={form.faculty}
                onChange={handleChange}
              >
                <option value="">Select</option>
                {faculties.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-green-800 text-sm font-medium mb-1.5">
              Year
            </label>
            <select
              name="year"
              className="input w-full"
              value={form.year}
              onChange={handleChange}
            >
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
              <option value="5">Year 5</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 font-medium flex items-center justify-center gap-2"
          >
            <MessageSquare size={16} />
            {loading ? 'Posting...' : 'Post Question (+5 pts)'}
          </button>
        </form>
      </div>
    </div>
  );
}
