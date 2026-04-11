// QuestionDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  ThumbsUp,
  Award,
  MessageSquare,
  CheckCircle,
  Trash2,
  Zap,
  AlertTriangle,
  Download,
} from 'lucide-react';

export default function QuestionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState('');
  const [selectedMcqOption, setSelectedMcqOption] = useState('');
  const [selectedMultiOptions, setSelectedMultiOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [likingQuestion, setLikingQuestion] = useState(false);
  const [likingAnswerId, setLikingAnswerId] = useState(null);
  const [deletingAnswerId, setDeletingAnswerId] = useState(null);
  const [deletingQuestion, setDeletingQuestion] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [togglingUrgent, setTogglingUrgent] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  useEffect(() => {
    fetchQuestion();
  }, [id]);

  const fetchQuestion = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/questions/${id}`);
      const loadedQuestion = res.data.question;

      setQuestion(loadedQuestion);

      if (user && loadedQuestion?.mcqResponses?.length) {
        const existingResponse = loadedQuestion.mcqResponses.find(
          (r) => r.user?._id === user._id || r.user === user._id
        );

        if (existingResponse) {
          if (loadedQuestion.questionType === 'mcq') {
            if (typeof existingResponse.selectedOption === 'string') {
              setSelectedMcqOption(existingResponse.selectedOption);
            } else if (
              typeof existingResponse.selectedOption === 'number' &&
              loadedQuestion.mcqOptions?.[existingResponse.selectedOption]
            ) {
              setSelectedMcqOption(
                loadedQuestion.mcqOptions[existingResponse.selectedOption].text
              );
            }
          }

          if (loadedQuestion.questionType === 'multiple_choice_question') {
            if (Array.isArray(existingResponse.selectedOptions)) {
              const normalizedSelectedOptions = existingResponse.selectedOptions.map(
                (item) => {
                  if (typeof item === 'string') return item;
                  if (
                    typeof item === 'number' &&
                    loadedQuestion.mcqOptions?.[item]
                  ) {
                    return loadedQuestion.mcqOptions[item].text;
                  }
                  return '';
                }
              ).filter(Boolean);

              setSelectedMultiOptions(normalizedSelectedOptions);
            } else if (typeof existingResponse.selectedOption === 'string') {
              setSelectedMultiOptions([existingResponse.selectedOption]);
            } else if (
              typeof existingResponse.selectedOption === 'number' &&
              loadedQuestion.mcqOptions?.[existingResponse.selectedOption]
            ) {
              setSelectedMultiOptions([
                loadedQuestion.mcqOptions[existingResponse.selectedOption].text,
              ]);
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load question');
      setQuestion(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async () => {
    if (!user) {
      toast.error('Please login first');
      return;
    }

    if (!answerContent.trim()) {
      toast.error('Please write your answer');
      return;
    }

    if (answerContent.trim().length < 50) {
      toast.error(
        `Answer must be at least 50 characters. Current length: ${answerContent.trim().length}`
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await axios.post(`/api/questions/${id}/answers`, {
        content: answerContent,
      });

      setQuestion(res.data.question);
      setAnswerContent('');
      toast.success(res.data.message || 'Answer submitted successfully');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitMcq = async () => {
    if (!user) {
      toast.error('Please login first');
      return;
    }

    if (!selectedMcqOption) {
      toast.error('Please select one option');
      return;
    }

    setSubmitting(true);

    try {
      const res = await axios.post(`/api/questions/${id}/mcq-answer`, {
        selectedOptions: [selectedMcqOption],
      });

      if (res.data.question) {
        setQuestion(res.data.question);
      }

      toast.success(res.data.message || 'MCQ answer submitted successfully');
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || 'Failed to submit MCQ answer'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleMultiOption = (optionText) => {
    setSelectedMultiOptions((prev) =>
      prev.includes(optionText)
        ? prev.filter((item) => item !== optionText)
        : [...prev, optionText]
    );
  };

  const handleSubmitMultipleChoice = async () => {
    if (!user) {
      toast.error('Please login first');
      return;
    }

    if (!selectedMultiOptions.length) {
      toast.error('Please select at least one option');
      return;
    }

    setSubmitting(true);

    try {
      const res = await axios.post(`/api/questions/${id}/mcq-answer`, {
        selectedOptions: selectedMultiOptions,
      });

      if (res.data.question) {
        setQuestion(res.data.question);
      }

      toast.success(
        res.data.message || 'Multiple choice answer submitted successfully'
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message ||
          'Failed to submit multiple choice answer'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLikeQuestion = async () => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    if (!question) return;

    if (question.author?._id === user._id) {
      toast.error('You cannot like your own question');
      return;
    }

    setLikingQuestion(true);

    try {
      const res = await axios.post(`/api/questions/${id}/upvote`);
      setQuestion(res.data.question);
      toast.success(res.data.message || 'Question like updated');
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || 'Failed to update question like'
      );
    } finally {
      setLikingQuestion(false);
    }
  };

  const handleLikeAnswer = async (answerId) => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    const selectedAnswer = question?.answers?.find((a) => a._id === answerId);

    if (selectedAnswer?.author?._id === user._id) {
      toast.error('You cannot like your own answer');
      return;
    }

    setLikingAnswerId(answerId);

    try {
      const res = await axios.post(
        `/api/questions/${id}/answers/${answerId}/upvote`
      );
      setQuestion(res.data.question);
      toast.success(res.data.message || 'Answer like updated');
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || 'Failed to update answer like'
      );
    } finally {
      setLikingAnswerId(null);
    }
  };

  const handleDeleteAnswer = async (answerId) => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete your answer?'
    );
    if (!confirmDelete) return;

    setDeletingAnswerId(answerId);

    try {
      const res = await axios.delete(`/api/questions/${id}/answers/${answerId}`);
      setQuestion(res.data.question);
      toast.success(res.data.message || 'Answer deleted successfully');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to delete answer');
    } finally {
      setDeletingAnswerId(null);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    if (!question) return;

    if (question.author?._id !== user._id) {
      toast.error('You can delete only your own question');
      return;
    }

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this question?'
    );
    if (!confirmDelete) return;

    setDeletingQuestion(true);

    try {
      const res = await axios.delete(`/api/questions/${id}`);
      toast.success(res.data.message || 'Question deleted successfully');
      navigate('/questions');
    } catch (error) {
      console.error(error);
      toast.error(
        error?.response?.data?.message || 'Failed to delete question'
      );
    } finally {
      setDeletingQuestion(false);
    }
  };

  const handleReport = async () => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    const reason = prompt('Enter report reason:');
    if (!reason || !reason.trim()) return;

    setReporting(true);

    try {
      const res = await axios.post(`/api/questions/${id}/report`, {
        reason: reason.trim(),
      });

      toast.success(res.data.message || 'Question reported');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to report question');
    } finally {
      setReporting(false);
    }
  };

  const handleToggleUrgent = async () => {
    if (!user) {
      toast.error('Please login');
      return;
    }

    setTogglingUrgent(true);
    try {
      const res = await axios.put(`/api/questions/${id}/urgent`);
      setQuestion((prev) => ({ ...prev, isUrgent: res.data.isUrgent }));
      toast.success(res.data.message || 'Urgent status updated');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to update urgent status');
    } finally {
      setTogglingUrgent(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-8">
        <div className="card h-48 animate-pulse" />
      </div>
    );
  }

  if (!question) {
    return (
      <div className="text-center py-20 text-green-600">Question not found</div>
    );
  }

  const bestAnswer = question.answers?.find((a) => a.isBestAnswer);
  const otherAnswers = question.answers?.filter((a) => !a.isBestAnswer) || [];
  const isEssay = question.questionType === 'essay';
  const isSingleMcq = question.questionType === 'mcq';
  const isMultipleChoiceQuestion =
    question.questionType === 'multiple_choice_question';
  const isQuestionOwner = user?._id === question.author?._id;
  const isAdmin = user?.role === 'admin';
  const canAdminAnswerReported = isAdmin && question.status === 'reported';

  const canAnswer =
    isEssay &&
    user &&
    !question.isClosed &&
    (question.status === 'active' || canAdminAnswerReported) &&
    (question.answers?.length || 0) < 5;

  const questionLikedByUser =
    user &&
    question.upvotes?.some((u) =>
      typeof u === 'string' ? u === user._id : u?._id === user._id
    );

  const mcqCounts = (question.mcqOptions || []).map((option) => {
    return (
      question.mcqResponses?.filter((r) => {
        if (typeof r.selectedOption === 'string') {
          return r.selectedOption === option.text;
        }

        if (
          typeof r.selectedOption === 'number' &&
          question.mcqOptions?.[r.selectedOption]
        ) {
          return question.mcqOptions[r.selectedOption].text === option.text;
        }

        return false;
      }).length || 0
    );
  });

  const multiCounts = (question.mcqOptions || []).map((option) => {
    return (
      question.mcqResponses?.filter((r) => {
        if (Array.isArray(r.selectedOptions)) {
          return r.selectedOptions.some((selected) => {
            if (typeof selected === 'string') {
              return selected === option.text;
            }

            if (
              typeof selected === 'number' &&
              question.mcqOptions?.[selected]
            ) {
              return question.mcqOptions[selected].text === option.text;
            }

            return false;
          });
        }

        if (typeof r.selectedOption === 'string') {
          return r.selectedOption === option.text;
        }

        if (
          typeof r.selectedOption === 'number' &&
          question.mcqOptions?.[r.selectedOption]
        ) {
          return question.mcqOptions[r.selectedOption].text === option.text;
        }

        return false;
      }).length || 0
    );
  });

  const getTypeConfig = (type) => {
    switch(type) {
      case 'essay': return { bg: 'from-violet-50 to-fuchsia-50', text: 'text-violet-700', border: 'border-violet-200/60', label: 'Essay' };
      case 'mcq': return { bg: 'from-cyan-50 to-blue-50', text: 'text-blue-700', border: 'border-blue-200/60', label: 'MCQ' };
      case 'multiple_choice_question': return { bg: 'from-amber-50 to-orange-50', text: 'text-amber-700', border: 'border-amber-200/60', label: 'Multiple Correct' };
      default: return { bg: 'from-slate-50 to-gray-50', text: 'text-slate-700', border: 'border-slate-200/60', label: type || 'Question' };
    }
  };
  const typeConfig = getTypeConfig(question.questionType);

 return (
  <>
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-lg shadow-violet-500/5 p-6 sm:p-8 space-y-5">
      <div className="flex gap-2 flex-wrap mb-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 text-violet-700 border border-violet-200/60 shadow-sm text-xs font-bold">
          {question.module}
        </span>

        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r ${typeConfig.bg} ${typeConfig.text} border ${typeConfig.border} shadow-sm text-xs font-bold`}>
          {typeConfig.label}
        </span>

        {question.faculty && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 shadow-sm text-xs font-bold">{question.faculty}</span>
        )}

        {question.year && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 shadow-sm text-xs font-bold">Year {question.year}</span>
        )}

        {bestAnswer && isEssay && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 border border-emerald-200 shadow-sm text-xs font-bold">
            <CheckCircle size={12} /> Best Answer Selected
          </span>
        )}

        {question.isClosed && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-rose-50 to-red-50 text-rose-700 border border-rose-200 shadow-sm text-xs font-bold">
            Closed
          </span>
        )}

        {question.isUrgent && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-fuchsia-500 to-rose-500 text-white shadow-sm text-xs font-bold shadow-fuchsia-500/20">
            <Zap size={12} className="fill-white" /> Urgent
          </span>
        )}
      </div>

      <h1 className="text-2xl sm:text-3xl font-display font-black text-slate-800 leading-snug">
        {question.title}
      </h1>

      <p className="text-slate-600 leading-relaxed whitespace-pre-wrap text-[15px]">
        {question.content}
      </p>

      {question.imageUrls && question.imageUrls.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 max-w-2xl">
          {question.imageUrls.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Question Attachment ${idx + 1}`}
              onClick={() => setPreviewImageUrl(img)}
              className="rounded-2xl w-full object-cover border border-slate-200 shadow-sm cursor-pointer hover:opacity-90 hover:scale-[1.01] transition-transform"
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap py-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-xs shadow-md">
            {question.author?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <span className="font-bold text-slate-700">{question.author?.name || 'Anonymous'}</span>
        </div>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
        <span className="font-medium">{new Date(question.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
        <span className="font-medium">{question.views || 0} views</span>
      </div>

      <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-slate-100">
        <button
          onClick={handleLikeQuestion}
          disabled={likingQuestion || isQuestionOwner}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-sm font-bold shadow-sm ${
            questionLikedByUser
              ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-violet-500/25'
              : 'bg-white border-2 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600 hover:shadow-md'
          } ${isQuestionOwner ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ThumbsUp size={16} className={questionLikedByUser ? 'text-white' : ''} />
          {question.upvotes?.length || 0}
        </button>

        {!isQuestionOwner && (
          <button
            onClick={handleReport}
            disabled={reporting}
            className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1.5 px-3 py-2 rounded-xl hover:bg-rose-50 transition-colors"
          >
            <AlertTriangle size={14} />
            {reporting ? 'Reporting...' : 'Report'}
          </button>
        )}

        {isQuestionOwner && (
          <>
            <button
              onClick={handleToggleUrgent}
              disabled={togglingUrgent}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 text-sm font-bold transition-colors ml-auto ${
                question.isUrgent ? 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Zap size={16} />
              {togglingUrgent ? 'Toggling...' : question.isUrgent ? 'Remove Urgent' : 'Mark Urgent'}
            </button>

            <button
              onClick={handleDeleteQuestion}
              disabled={deletingQuestion}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-rose-100 bg-rose-50 text-rose-600 text-sm font-bold hover:bg-rose-100 hover:border-rose-200 transition-colors ${question.isUrgent ? '' : 'ml-auto'}`}
            >
              <Trash2 size={16} />
              {deletingQuestion ? 'Deleting...' : 'Delete Question'}
            </button>
          </>
        )}
      </div>
    </div>

    {question.isUrgent && !isQuestionOwner && (
      <div className="flex items-center p-5 rounded-3xl bg-gradient-to-r from-fuchsia-50 via-rose-50 to-pink-50 border-2 border-fuchsia-200/60 shadow-lg shadow-fuchsia-500/5 mb-6 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-rose-500 flex items-center justify-center shrink-0 shadow-md shadow-fuchsia-500/30">
          <Zap size={22} className="text-white fill-white/50" />
        </div>
        <div>
          <h4 className="font-bold text-fuchsia-900 text-lg">Urgent Question Bonus</h4>
          <p className="text-sm font-medium text-fuchsia-700">Answer this question to earn an extra +10 points and increase your Active Participant ranking on the Leaderboard!</p>
        </div>
      </div>
    )}

    {isSingleMcq && (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-lg shadow-blue-500/5 p-6 sm:p-8 space-y-6">
        <div>
          <h3 className="font-display font-bold text-slate-800 text-lg">MCQ Options</h3>
          <p className="text-sm text-slate-500 mt-1">Select the correct single option</p>
        </div>

        <div className="space-y-3">
          {question.mcqOptions?.length > 0 ? (
            question.mcqOptions.map((option, index) => (
              <label
                key={index}
                onClick={() => setSelectedMcqOption(option.text)}
                className={`flex items-center justify-between gap-4 border-2 rounded-2xl px-5 py-4 cursor-pointer transition-all duration-300 ${
                  selectedMcqOption === option.text
                    ? 'border-blue-400 bg-blue-50/50 shadow-sm'
                    : 'border-slate-100 bg-white hover:border-blue-200 hover:bg-blue-50/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    selectedMcqOption === option.text ? 'border-blue-500 pt-[0px]' : 'border-slate-300'
                  }`}>
                    {selectedMcqOption === option.text && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                  </div>
                  <span className={`font-medium ${selectedMcqOption === option.text ? 'text-blue-900' : 'text-slate-700'}`}>
                    {option.text}
                  </span>
                </div>
                <div className="shrink-0 text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {mcqCounts[index]} votes
                </div>
              </label>
            ))
          ) : (
            <div className="bg-rose-50 text-rose-600 border border-rose-200 p-4 rounded-xl text-sm font-medium">
              No MCQ options available.
            </div>
          )}
        </div>

        {user ? (
          <button
            onClick={handleSubmitMcq}
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 hover:-translate-y-0.5 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Submitting...' : 'Submit MCQ Answer'}
          </button>
        ) : (
          <Link to="/login" className="block text-center py-3 text-blue-600 hover:text-blue-700 font-bold bg-blue-50 rounded-xl">
            Login to answer this MCQ
          </Link>
        )}
      </div>
    )}

    {isMultipleChoiceQuestion && (
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/60 shadow-lg shadow-orange-500/5 p-6 sm:p-8 space-y-6">
        <div>
          <h3 className="font-display font-bold text-slate-800 text-lg">Multiple Choice Question</h3>
          <p className="text-sm text-slate-500 mt-1">Select one or more correct options</p>
        </div>

        <div className="space-y-3">
          {question.mcqOptions?.length > 0 ? (
            question.mcqOptions.map((option, index) => {
              const isSelected = selectedMultiOptions.includes(option.text);
              return (
              <label
                key={index}
                onClick={() => handleToggleMultiOption(option.text)}
                className={`flex items-center justify-between gap-4 border-2 rounded-2xl px-5 py-4 cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? 'border-orange-400 bg-orange-50/50 shadow-sm'
                    : 'border-slate-100 bg-white hover:border-orange-200 hover:bg-orange-50/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                    isSelected ? 'border-orange-500 bg-orange-500 text-white' : 'border-slate-300'
                  }`}>
                    {isSelected && <CheckCircle size={14} />}
                  </div>
                  <span className={`font-medium ${isSelected ? 'text-orange-900' : 'text-slate-700'}`}>
                    {option.text}
                  </span>
                </div>
                <div className="shrink-0 text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {multiCounts[index]} picks
                </div>
              </label>
              );
            })
          ) : (
            <div className="bg-rose-50 text-rose-600 border border-rose-200 p-4 rounded-xl text-sm font-medium">
              No options available.
            </div>
          )}
        </div>

        {user ? (
          <button
            onClick={handleSubmitMultipleChoice}
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/35 hover:-translate-y-0.5 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Submitting...' : 'Submit Answer Options'}
          </button>
        ) : (
          <Link to="/login" className="block text-center py-3 text-orange-600 hover:text-orange-700 font-bold bg-orange-50 rounded-xl">
            Login to answer this question
          </Link>
        )}
      </div>
    )}

    {isEssay && bestAnswer && (
      <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-3xl border-2 border-emerald-200 shadow-lg shadow-emerald-500/10 p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm shadow-sm">
          <Award size={16} /> Best Answer
        </div>

        <p className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
          {bestAnswer.content}
        </p>

        <div className="flex items-center justify-between gap-4 flex-wrap pt-4 border-t border-emerald-200/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-xs shadow-md">
              {bestAnswer.author?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-900">{bestAnswer.author?.name}</div>
              <div className="text-xs font-bold text-emerald-600">{bestAnswer.author?.points || 0} pts</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleLikeAnswer(bestAnswer._id)}
              disabled={
                likingAnswerId === bestAnswer._id ||
                bestAnswer.author?._id === user?._id
              }
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 transition-all font-bold text-sm ${
                bestAnswer.author?._id === user?._id
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-400 cursor-not-allowed'
                  : 'bg-white border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-300 hover:text-emerald-700 shadow-sm'
              }`}
            >
              <ThumbsUp size={14} /> {bestAnswer.upvotes?.length || 0}
            </button>

            {user?._id === bestAnswer.author?._id && (
              <button
                onClick={() => handleDeleteAnswer(bestAnswer._id)}
                disabled={deletingAnswerId === bestAnswer._id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-rose-200 bg-white text-rose-500 text-sm font-bold hover:bg-rose-50 hover:border-rose-300 transition-all shadow-sm"
              >
                <Trash2 size={14} />
                {deletingAnswerId === bestAnswer._id ? 'Deleting...' : 'Delete'}
              </button>
            )}
          </div>
        </div>
      </div>
    )}

    {isEssay && (
      <div className="space-y-5">
        <h2 className="font-display font-black text-slate-800 text-xl flex items-center gap-2.5">
          <MessageSquare size={22} className="text-fuchsia-500" /> 
          {question.answers?.length || 0} Answers
        </h2>

        {otherAnswers.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-3xl p-8 text-center shadow-lg shadow-slate-200/20">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-3">
               <MessageSquare size={28} className="text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">
              {bestAnswer ? 'No other answers yet.' : 'Be the first to answer this question!'}
            </p>
          </div>
        ) : (
          otherAnswers.map((a) => {
            const isOwnAnswer = a.author?._id === user?._id;
            const likedByUser =
              user &&
              a.upvotes?.some((u) =>
                typeof u === 'string' ? u === user._id : u?._id === user._id
              );

            return (
              <div key={a._id} className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-3xl p-6 sm:p-8 shadow-lg shadow-slate-200/20 space-y-4 transition-all hover:shadow-xl hover:shadow-violet-500/5 hover:border-violet-200/60">
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {a.content}
                </p>

                <div className="flex items-center justify-between gap-4 flex-wrap pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                      {a.author?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-800">{a.author?.name}</div>
                      <div className="text-xs font-bold text-violet-600">{a.author?.points || 0} pts</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleLikeAnswer(a._id)}
                      disabled={likingAnswerId === a._id || isOwnAnswer}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 transition-all font-bold text-sm shadow-sm ${
                        likedByUser
                          ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 border-transparent text-white shadow-violet-500/25'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-600 hover:shadow-md'
                      } ${isOwnAnswer ? 'opacity-50 cursor-not-allowed hidden' : ''}`}
                    >
                      <ThumbsUp size={14} /> {a.upvotes?.length || 0}
                    </button>

                    {isOwnAnswer && (
                      <button
                        onClick={() => handleDeleteAnswer(a._id)}
                        disabled={deletingAnswerId === a._id}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-rose-200 bg-white text-rose-500 text-sm font-bold hover:bg-rose-50 hover:border-rose-300 transition-all shadow-sm"
                      >
                        <Trash2 size={14} />
                        {deletingAnswerId === a._id ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    )}

    {isEssay && canAnswer ? (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-3xl p-6 sm:p-8 shadow-xl shadow-fuchsia-500/5 space-y-4 mt-8">
        <h3 className="font-display font-black text-slate-800 text-lg flex items-center gap-2">
           <MessageSquare size={20} className="text-fuchsia-500" />
           {isAdmin ? 'Admin Answer' : 'Your Answer'}
        </h3>

        <textarea
          className="w-full py-4 px-5 text-base rounded-2xl border-2 border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-4 focus:ring-violet-500/10 transition-all duration-300 h-40 resize-none font-medium"
          placeholder="Write a highly detailed, helpful answer..."
          value={answerContent}
          onChange={(e) => setAnswerContent(e.target.value)}
        />

        <div className="flex items-center justify-between px-1">
          <p className={`text-xs font-bold ${answerContent.trim().length < 50 ? 'text-rose-500' : 'text-emerald-500'}`}>
            {answerContent.trim().length} / 50 min characters
          </p>
          {canAdminAnswerReported && (
            <p className="text-xs font-bold text-amber-600">
              Admin reply on a reported question
            </p>
          )}
        </div>

        <button
          onClick={handleAnswer}
          disabled={submitting || !answerContent.trim()}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-bold shadow-lg shadow-violet-500/25 hover:shadow-xl hover:shadow-violet-500/35 hover:-translate-y-0.5 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : 'Post Answer (+15 pts)'}
        </button>
      </div>
    ) : isEssay && user ? (
      <div className="bg-slate-50 border-2 border-slate-200 rounded-3xl p-6 text-center text-slate-500 font-bold">
        {question.isClosed
          ? 'This question is closed. You cannot add an answer.'
          : question.status !== 'active' && !(isAdmin && question.status === 'reported')
          ? `This question is ${question.status}. You cannot add an answer.`
          : (question.answers?.length || 0) >= 5
          ? 'This question already has the maximum of 5 answers.'
          : 'You cannot answer this question.'}
      </div>
    ) : isEssay ? (
      <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 border-2 border-violet-100 rounded-3xl p-6 sm:p-8 text-center">
        <p className="text-violet-800 font-medium mb-3">Want to share your knowledge?</p>
        <Link to="/login" className="inline-flex items-center justify-center py-3 px-6 rounded-xl bg-violet-600 text-white font-bold shadow-md shadow-violet-500/20 hover:shadow-lg hover:bg-violet-700 transition-all text-sm">
          Login to answer
        </Link>
      </div>
    ) : null}
  </div>

      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewImageUrl('')}
        >
          <div className="relative max-h-full max-w-6xl">
            <a
              href={previewImageUrl}
              download={`question-image-${previewImageUrl.split('/').pop()}`}
              target="_blank"
              onClick={(event) => event.stopPropagation()}
              className="absolute right-20 top-3 z-10 rounded-full bg-blue-600/80 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-600 flex items-center gap-2"
            >
              <Download size={16} /> Download
            </a>
            <button
              type="button"
              onClick={() => setPreviewImageUrl('')}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-3 py-2 text-sm font-semibold text-white transition hover:bg-black/80 flex items-center gap-2"
            >
              Close
            </button>
            <img
              src={previewImageUrl}
              alt="Full size attachment"
              className="max-h-[90vh] max-w-full rounded-3xl object-contain shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        </div>
      )}
  </>
);
}
