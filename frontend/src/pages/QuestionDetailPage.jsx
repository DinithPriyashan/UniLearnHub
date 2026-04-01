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
  AlertTriangle,
  CheckCircle,
  Trash2,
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

  const canAnswer =
    isEssay &&
    user &&
    !question.isClosed &&
    question.status === 'active' &&
    (question.answers?.length || 0) < 10;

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

 return (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
    <div className="card p-6 space-y-4">
      <div className="flex gap-2 flex-wrap">
        <span className="badge bg-teal-50 text-teal-700">{question.module}</span>

        <span className="badge bg-indigo-50 text-indigo-700 border border-indigo-200 capitalize">
          {question.questionType === 'multiple_choice_question'
            ? 'Multiple Choice Question'
            : question.questionType}
        </span>

        {question.faculty && (
          <span className="badge bg-green-50 text-green-600">{question.faculty}</span>
        )}

        {question.year && (
          <span className="badge bg-lime-50 text-lime-700">Year {question.year}</span>
        )}

        {bestAnswer && isEssay && (
          <span className="badge bg-emerald-50 text-emerald-700 flex items-center gap-1 border border-emerald-200">
            <CheckCircle size={10} /> Best Answer Selected
          </span>
        )}

        {question.isClosed && (
          <span className="badge bg-rose-50 text-rose-700 border border-rose-200">
            Closed
          </span>
        )}
      </div>

      <h1 className="text-xl font-display font-bold text-green-900">
        {question.title}
      </h1>

      <p className="text-green-700 leading-relaxed whitespace-pre-wrap">
        {question.content}
      </p>

      <div className="flex items-center gap-4 text-sm text-green-500 flex-wrap">
        <span className="font-medium text-green-700">{question.author?.name}</span>
        <span>{new Date(question.createdAt).toLocaleDateString()}</span>
        <span>{question.views || 0} views</span>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={handleLikeQuestion}
          disabled={likingQuestion || isQuestionOwner}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-sm ${
            questionLikedByUser
              ? 'bg-teal-50 border-teal-300 text-teal-700'
              : 'bg-green-50 hover:bg-teal-50 border-green-200 hover:border-teal-300 text-green-600 hover:text-teal-700'
          } ${isQuestionOwner ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <ThumbsUp size={13} />
          {question.upvotes?.length || 0}
        </button>

        {!isQuestionOwner && (
          <button
            onClick={handleReport}
            disabled={reporting}
            className="btn-ghost text-xs text-rose-500 flex items-center gap-1"
          >
            <AlertTriangle size={12} />
            {reporting ? 'Reporting...' : 'Report'}
          </button>
        )}

        {isQuestionOwner && (
          <button
            onClick={handleDeleteQuestion}
            disabled={deletingQuestion}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-sm hover:bg-rose-100"
          >
            <Trash2 size={13} />
            {deletingQuestion ? 'Deleting...' : 'Delete Question'}
          </button>
        )}
      </div>
    </div>

    {isSingleMcq && (
      <div className="card p-5 space-y-4">
        <h3 className="font-display font-semibold text-green-900">MCQ Options</h3>

        <div className="space-y-3">
          {question.mcqOptions?.length > 0 ? (
            question.mcqOptions.map((option, index) => (
              <label
                key={index}
                className="flex items-center justify-between gap-3 border rounded-xl px-4 py-3 cursor-pointer hover:bg-green-50"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="mcqOption"
                    checked={selectedMcqOption === option.text}
                    onChange={() => setSelectedMcqOption(option.text)}
                  />
                  <span className="text-green-800">{option.text}</span>
                </div>
                <span className="text-sm text-green-600">{mcqCounts[index]} votes</span>
              </label>
            ))
          ) : (
            <div className="card p-4 text-red-500 text-sm">
              No MCQ options available.
            </div>
          )}
        </div>

        {user ? (
          <button
            onClick={handleSubmitMcq}
            disabled={submitting}
            className="btn-primary"
          >
            {submitting ? 'Submitting...' : 'Submit MCQ Answer'}
          </button>
        ) : (
          <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium">
            Login to answer this MCQ
          </Link>
        )}
      </div>
    )}

    {isMultipleChoiceQuestion && (
      <div className="card p-5 space-y-4">
        <h3 className="font-display font-semibold text-green-900">
          Multiple Choice Question
        </h3>

        <p className="text-sm text-green-600">
          Select one or more correct answers.
        </p>

        <div className="space-y-3">
          {question.mcqOptions?.length > 0 ? (
            question.mcqOptions.map((option, index) => (
              <label
                key={index}
                className="flex items-center justify-between gap-3 border rounded-xl px-4 py-3 cursor-pointer hover:bg-green-50"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedMultiOptions.includes(option.text)}
                    onChange={() => handleToggleMultiOption(option.text)}
                  />
                  <span className="text-green-800">{option.text}</span>
                </div>
                <span className="text-sm text-green-600">
                  {multiCounts[index]} selections
                </span>
              </label>
            ))
          ) : (
            <div className="card p-4 text-red-500 text-sm">
              No multiple choice options available.
            </div>
          )}
        </div>

        {user ? (
          <button
            onClick={handleSubmitMultipleChoice}
            disabled={submitting}
            className="btn-primary"
          >
            {submitting ? 'Submitting...' : 'Submit Multiple Choice Answer'}
          </button>
        ) : (
          <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium">
            Login to answer this question
          </Link>
        )}
      </div>
    )}

    {isEssay && bestAnswer && (
      <div className="card border-emerald-300 bg-emerald-50 p-5 space-y-3">
        <div className="flex items-center gap-2 text-emerald-700 font-medium text-sm">
          <Award size={15} /> Best Answer
        </div>

        <p className="text-green-800 leading-relaxed whitespace-pre-wrap">
          {bestAnswer.content}
        </p>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 text-sm text-green-600">
            <span>{bestAnswer.author?.name}</span>
            <span className="badge bg-emerald-100 text-emerald-700">
              {bestAnswer.author?.points || 0} pts
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleLikeAnswer(bestAnswer._id)}
              disabled={
                likingAnswerId === bestAnswer._id ||
                bestAnswer.author?._id === user?._id
              }
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs transition-all ${
                bestAnswer.author?._id === user?._id
                  ? 'bg-green-50 border-green-200 text-green-400 cursor-not-allowed'
                  : 'bg-green-50 hover:bg-teal-50 border-green-200 text-green-600'
              }`}
            >
              <ThumbsUp size={11} /> {bestAnswer.upvotes?.length || 0}
            </button>

            {user?._id === bestAnswer.author?._id && (
              <button
                onClick={() => handleDeleteAnswer(bestAnswer._id)}
                disabled={deletingAnswerId === bestAnswer._id}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-xs hover:bg-rose-100"
              >
                <Trash2 size={11} />
                {deletingAnswerId === bestAnswer._id ? 'Deleting...' : 'Delete'}
              </button>
            )}
          </div>
        </div>
      </div>
    )}

    {isEssay && (
      <div className="space-y-4">
        <h2 className="font-display font-semibold text-green-900 text-lg flex items-center gap-2">
          <MessageSquare size={18} /> {question.answers?.length || 0} Answers
        </h2>

        {otherAnswers.length === 0 ? (
          <div className="card p-5 text-green-600">
            {bestAnswer ? 'No other answers yet.' : 'No answers yet.'}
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
              <div key={a._id} className="card p-5 space-y-3">
                <p className="text-green-800 leading-relaxed whitespace-pre-wrap">
                  {a.content}
                </p>

                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 text-sm text-green-500">
                    <span className="font-medium text-green-700">{a.author?.name}</span>
                    <span className="badge bg-green-50 text-green-600 border border-green-200 text-xs">
                      {a.author?.points || 0} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleLikeAnswer(a._id)}
                      disabled={likingAnswerId === a._id || isOwnAnswer}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs transition-all ${
                        likedByUser
                          ? 'bg-teal-50 border-teal-300 text-teal-700'
                          : 'bg-green-50 hover:bg-teal-50 border-green-200 text-green-600'
                      } ${isOwnAnswer ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <ThumbsUp size={11} /> {a.upvotes?.length || 0}
                    </button>

                    {isOwnAnswer && (
                      <button
                        onClick={() => handleDeleteAnswer(a._id)}
                        disabled={deletingAnswerId === a._id}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 text-xs hover:bg-rose-100"
                      >
                        <Trash2 size={11} />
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
      <div className="card p-5 space-y-3">
        <h3 className="font-display font-semibold text-green-900">Your Answer</h3>

        <textarea
          className="input h-36 resize-none"
          placeholder="Write a detailed, helpful answer..."
          value={answerContent}
          onChange={(e) => setAnswerContent(e.target.value)}
        />

        <p
          className={`text-sm ${
            answerContent.trim().length < 50 ? 'text-red-500' : 'text-green-600'
          }`}
        >
          {answerContent.trim().length}/50 characters minimum
        </p>

        <button
          onClick={handleAnswer}
          disabled={submitting || !answerContent.trim()}
          className="btn-primary"
        >
          {submitting ? 'Submitting...' : 'Submit Answer (+15 pts)'}
        </button>
      </div>
    ) : isEssay && user ? (
      <div className="card p-5 text-center text-green-600">
        {question.isClosed
          ? 'This question is closed. You cannot add an answer.'
          : question.status !== 'active'
          ? `This question is ${question.status}. You cannot add an answer.`
          : (question.answers?.length || 0) >= 5
          ? 'This question already has the maximum of 5 answers.'
          : 'You cannot answer this question.'}
      </div>
    ) : isEssay ? (
      <div className="card p-5 text-center text-green-600">
        <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium">
          Login to answer this question
        </Link>
      </div>
    ) : null}
  </div>
);
}