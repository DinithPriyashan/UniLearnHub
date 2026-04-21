import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  MessagesSquare,
  Mic,
  MicOff,
  Image as ImageIcon,
  Send,
  Sparkles,
  Shield,
  User,
  MessageCircle,
  Clock3,
  Volume2,
  PlusCircle,
  RefreshCw,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';

const DISCUSSION_TITLE_MAX_LENGTH = 120;
const DISCUSSION_MESSAGE_MAX_LENGTH = 1000;

function VoiceRecorder({ onRecorded, disabled = false, compact = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [supported, setSupported] = useState(false);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && !!window.MediaRecorder && !!navigator.mediaDevices);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startRecording = async () => {
    if (!supported || disabled) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      streamRef.current = stream;
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const file = new File([blob], `voice-note-${Date.now()}.webm`, {
          type: blob.type || 'audio/webm',
        });
        onRecorded(file);
        stopTracks();
      };

      recorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error(error);
      toast.error('Microphone access was blocked');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={isRecording ? stopRecording : startRecording}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-all duration-300 ${
        isRecording
          ? 'border-rose-300 bg-rose-50 text-rose-600 shadow-lg shadow-rose-500/20'
          : 'border-violet-200 bg-violet-50 text-violet-700 hover:border-violet-300 hover:bg-violet-100 hover:shadow-md'
      } ${compact ? 'px-3 py-2 text-xs' : ''}`}
    >
      {isRecording ? <MicOff size={compact ? 14 : 16} /> : <Mic size={compact ? 14 : 16} />}
      {isRecording ? 'Stop Recording' : compact ? 'Record Voice' : 'Record Voice Note'}
    </button>
  );
}

function MediaPreview({ imageUrl, audioUrl, onImageClick }) {
  if (!imageUrl && !audioUrl) return null;

  return (
    <div className="space-y-3">
      {imageUrl && (
        <button
          type="button"
          onClick={() => onImageClick?.(imageUrl)}
          className="block w-full max-w-xl overflow-hidden rounded-2xl border border-violet-200 shadow-lg shadow-violet-500/10 transition-transform hover:scale-[1.01]"
        >
          <img
            src={imageUrl}
            alt="Discussion attachment"
            className="max-h-56 w-full object-cover object-top"
          />
        </button>
      )}
      {audioUrl && (
        <div className="rounded-2xl border border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 to-pink-50 p-3 shadow-md">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-fuchsia-700">
            <Volume2 size={15} />
            Voice note
          </div>
          <audio controls className="w-full">
            <source src={audioUrl} />
          </audio>
        </div>
      )}
    </div>
  );
}

function formatDate(date) {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function DiscussionsPage() {
  const { user } = useAuth();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [replyingId, setReplyingId] = useState('');
  const [openReplyId, setOpenReplyId] = useState('');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [editingDiscussionId, setEditingDiscussionId] = useState('');
  const [savingDiscussionId, setSavingDiscussionId] = useState('');
  const [deletingDiscussionId, setDeletingDiscussionId] = useState('');
  const [deletingReplyId, setDeletingReplyId] = useState('');

  const [threadForm, setThreadForm] = useState({
    title: '',
    content: '',
    image: null,
    audio: null,
  });
  const [editForm, setEditForm] = useState({ title: '', content: '' });

  const [replyForms, setReplyForms] = useState({});

  const canAccessDiscussions = ['student', 'admin'].includes(user?.role);
  const canCreateThread = user?.role === 'student';
  const canReply = canAccessDiscussions;
  const canSubmitDiscussion = canCreateThread && !!threadForm.image && !submitting;

  const discussionCountLabel = useMemo(
    () => `${discussions.length} discussion${discussions.length === 1 ? '' : 's'}`,
    [discussions.length]
  );

  const fetchDiscussions = async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await axios.get('/api/discussions');
      setDiscussions(res.data.discussions || []);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to load discussions');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, []);

  useEffect(() => {
    if (!previewImageUrl) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setPreviewImageUrl('');
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [previewImageUrl]);

  const buildFormData = ({ title, content, image, audio }) => {
    const formData = new FormData();
    if (title !== undefined) formData.append('title', title);
    formData.append('content', content || '');
    if (image) formData.append('image', image);
    if (audio) formData.append('audio', audio);
    return formData;
  };

  const resetThreadForm = () => {
    setThreadForm({
      title: '',
      content: '',
      image: null,
      audio: null,
    });
  };

  const handleCreateDiscussion = async (e) => {
    e.preventDefault();
    if (!canCreateThread) {
      toast.error('Only students can start new discussions');
      return;
    }

    const cleanTitle = threadForm.title.trim();
    const cleanContent = threadForm.content.trim();

    if (!cleanTitle) {
      toast.error('Title cannot be empty');
      return;
    }

    if (!cleanContent) {
      toast.error('Message cannot be empty');
      return;
    }

    if (!threadForm.image) {
      toast.error('Please upload a photo before posting');
      return;
    }

    setSubmitting(true);
    try {
      const formData = buildFormData({
        ...threadForm,
        title: cleanTitle,
        content: cleanContent,
      });
      const res = await axios.post('/api/discussions', formData);
      setDiscussions((prev) => [res.data.discussion, ...prev]);
      resetThreadForm();
      toast.success(res.data.message || 'Discussion created');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to create discussion');
    } finally {
      setSubmitting(false);
    }
  };

  const setReplyField = (discussionId, field, value) => {
    setReplyForms((prev) => ({
      ...prev,
      [discussionId]: {
        content: '',
        image: null,
        audio: null,
        ...prev[discussionId],
        [field]: value,
      },
    }));
  };

  const handleReply = async (discussionId) => {
    const current = replyForms[discussionId] || { content: '', image: null, audio: null };
    const cleanContent = current.content.trim();

    if (!canReply) {
      toast.error('Only students and admins can reply to discussions');
      return;
    }

    if (!cleanContent && !current.image && !current.audio) {
      toast.error('Reply must include text, an image, or a voice note');
      return;
    }

    setReplyingId(discussionId);
    try {
      const formData = buildFormData({
        ...current,
        content: cleanContent,
      });
      const res = await axios.post(`/api/discussions/${discussionId}/replies`, formData);
      setDiscussions((prev) =>
        prev.map((discussion) =>
          discussion._id === discussionId ? res.data.discussion : discussion
        )
      );
      setReplyForms((prev) => ({
        ...prev,
        [discussionId]: { content: '', image: null, audio: null },
      }));
      setOpenReplyId('');
      toast.success(res.data.message || 'Reply added');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to send reply');
    } finally {
      setReplyingId('');
    }
  };

  const startEditingDiscussion = (discussion) => {
    setEditingDiscussionId(discussion._id);
    setEditForm({
      title: discussion.title || '',
      content: discussion.content || '',
    });
  };

  const cancelEditingDiscussion = () => {
    setEditingDiscussionId('');
    setEditForm({ title: '', content: '' });
  };

  const handleUpdateDiscussion = async (discussionId) => {
    const cleanTitle = editForm.title.trim();
    const cleanContent = editForm.content.trim();

    if (!cleanTitle) {
      toast.error('Title cannot be empty');
      return;
    }

    if (!cleanContent) {
      toast.error('Message cannot be empty');
      return;
    }

    setSavingDiscussionId(discussionId);
    try {
      const res = await axios.put(`/api/discussions/${discussionId}`, {
        title: cleanTitle,
        content: cleanContent,
      });
      setDiscussions((prev) =>
        prev.map((discussion) =>
          discussion._id === discussionId ? res.data.discussion : discussion
        )
      );
      cancelEditingDiscussion();
      toast.success(res.data.message || 'Discussion updated');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to update discussion');
    } finally {
      setSavingDiscussionId('');
    }
  };

  const handleDeleteDiscussion = async (discussionId) => {
    const confirmed = window.confirm('Delete this discussion post? This cannot be undone.');
    if (!confirmed) return;

    setDeletingDiscussionId(discussionId);
    try {
      const res = await axios.delete(`/api/discussions/${discussionId}`);
      setDiscussions((prev) => prev.filter((discussion) => discussion._id !== discussionId));
      if (editingDiscussionId === discussionId) {
        cancelEditingDiscussion();
      }
      toast.success(res.data.message || 'Discussion deleted');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to delete discussion');
    } finally {
      setDeletingDiscussionId('');
    }
  };

  const handleDeleteReply = async (discussionId, replyId) => {
    const confirmed = window.confirm('Delete this reply? This cannot be undone.');
    if (!confirmed) return;

    setDeletingReplyId(replyId);
    try {
      const res = await axios.delete(`/api/discussions/${discussionId}/replies/${replyId}`);
      setDiscussions((prev) =>
        prev.map((discussion) =>
          discussion._id === discussionId ? res.data.discussion : discussion
        )
      );
      toast.success(res.data.message || 'Reply deleted');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to delete reply');
    } finally {
      setDeletingReplyId('');
    }
  };

  return (
    <>
      <style>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite;
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%);
          animation: shimmer 2s ease-in-out infinite;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-violet-50/30 via-fuchsia-50/20 to-pink-50/30">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Hero Header */}
          <section className="relative overflow-hidden rounded-[2rem] border border-violet-200/50 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-600 px-6 py-10 text-white shadow-2xl shadow-violet-500/25 sm:px-10">
            <div className="absolute inset-0 opacity-30">
              <div className="absolute -left-16 top-0 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
              <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-pink-400/30 blur-3xl" />
            </div>

            {/* Animated gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 via-fuchsia-500/20 to-pink-500/20 animate-gradient" />
            
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm px-4 py-2 text-sm font-semibold text-white shadow-lg">
                  <Sparkles size={15} className="animate-pulse" />
                  Student help room
                  <span className="flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-pink-300 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                </div>

                <div className="space-y-3">
                  <h1 className="max-w-3xl font-display text-4xl font-black tracking-tight text-white sm:text-5xl drop-shadow-lg">
                    Discussions
                  </h1>
                  <p className="max-w-2xl text-base leading-7 text-violet-100 sm:text-lg">
                    Share a snapped question, ask for help with a diagram, or send a quick voice note.
                    Students can open threads, and both students and admins can reply.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="rounded-full border border-white/30 bg-white/15 backdrop-blur-sm px-4 py-2 font-semibold text-white shadow-lg">
                    {discussionCountLabel}
                  </span>
                  <span className="rounded-full border border-pink-300/30 bg-pink-400/20 backdrop-blur-sm px-4 py-2 font-semibold text-white shadow-lg">
                    Photo and voice attachments enabled
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fetchDiscussions(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 self-start rounded-2xl border-2 border-white/30 bg-white/10 backdrop-blur-sm px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-white/20 hover:border-white/50 hover:shadow-xl disabled:opacity-60 lg:self-auto"
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </section>

          <div className="mt-8 grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
            {/* Sidebar - Create Discussion */}
            <aside className="space-y-6">
              <div className="rounded-[2rem] border border-violet-200 bg-white/90 backdrop-blur-sm p-6 shadow-2xl shadow-violet-500/20">
                <div className="mb-5 flex items-center gap-3">
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 text-white shadow-lg shadow-fuchsia-500/30">
                    <PlusCircle size={22} />
                    <div className="absolute inset-0 rounded-2xl overflow-hidden">
                      <div className="absolute inset-0 animate-shimmer" />
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                      Start A Discussion
                    </h2>
                    <p className="text-sm text-violet-500">Students can open a new help thread here.</p>
                  </div>
                </div>

                {!canCreateThread ? (
                  <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 text-sm text-amber-800">
                    {user?.role === 'admin'
                      ? 'Admins can review and reply to discussions, but only students can start new threads.'
                      : 'Please sign in as a student account to open a new discussion.'}
                  </div>
                ) : (
                  <form className="space-y-4" onSubmit={handleCreateDiscussion}>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <label className="text-xs font-bold uppercase tracking-[0.22em] text-violet-600">
                          Title
                        </label>
                        <span className="text-xs font-medium text-violet-500">
                          {threadForm.title.length}/{DISCUSSION_TITLE_MAX_LENGTH}
                        </span>
                      </div>
                      <input
                        className="w-full rounded-2xl border-2 border-violet-200 bg-violet-50/50 px-4 py-3 text-sm text-violet-900 outline-none transition-all focus:border-fuchsia-400 focus:bg-white focus:ring-4 focus:ring-fuchsia-100"
                        placeholder="Example: Can someone explain this integration step?"
                        value={threadForm.title}
                        maxLength={DISCUSSION_TITLE_MAX_LENGTH}
                        onChange={(e) => setThreadForm((prev) => ({ ...prev, title: e.target.value }))}
                      />
                      <p className="text-xs text-violet-500">
                        Title is required. Maximum {DISCUSSION_TITLE_MAX_LENGTH} characters.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <label className="text-xs font-bold uppercase tracking-[0.22em] text-violet-600">
                          Message
                        </label>
                        <span className="text-xs font-medium text-violet-500">
                          {threadForm.content.length}/{DISCUSSION_MESSAGE_MAX_LENGTH}
                        </span>
                      </div>
                      <textarea
                        className="min-h-[150px] w-full rounded-2xl border-2 border-violet-200 bg-violet-50/50 px-4 py-3 text-sm text-violet-900 outline-none transition-all focus:border-fuchsia-400 focus:bg-white focus:ring-4 focus:ring-fuchsia-100"
                        placeholder="Add context, what you tried, or what part is confusing."
                        value={threadForm.content}
                        maxLength={DISCUSSION_MESSAGE_MAX_LENGTH}
                        onChange={(e) => setThreadForm((prev) => ({ ...prev, content: e.target.value }))}
                      />
                      <p className="text-xs text-violet-500">
                        Message is required. Maximum {DISCUSSION_MESSAGE_MAX_LENGTH} characters.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-fuchsia-200 bg-fuchsia-50 px-4 py-3 text-sm font-semibold text-fuchsia-700 transition-all hover:border-fuchsia-300 hover:bg-fuchsia-100 hover:shadow-md">
                        <ImageIcon size={16} className="text-fuchsia-500" />
                        Add Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => setThreadForm((prev) => ({ ...prev, image: e.target.files?.[0] || null }))}
                        />
                      </label>

                      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3 text-sm font-semibold text-pink-700 transition-all hover:border-pink-300 hover:bg-pink-100 hover:shadow-md">
                        <Volume2 size={16} className="text-pink-500" />
                        Upload Audio
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => setThreadForm((prev) => ({ ...prev, audio: e.target.files?.[0] || null }))}
                        />
                      </label>
                    </div>

                    <VoiceRecorder
                      onRecorded={(file) => setThreadForm((prev) => ({ ...prev, audio: file }))}
                      disabled={submitting}
                    />

                    {(threadForm.image || threadForm.audio) && (
                      <div className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-fuchsia-50 p-4 text-sm text-violet-700">
                        {threadForm.image && <p className="flex items-center gap-2"><ImageIcon size={14} /> Photo ready: {threadForm.image.name}</p>}
                        {threadForm.audio && <p className="flex items-center gap-2 mt-1"><Volume2 size={14} /> Audio ready: {threadForm.audio.name}</p>}
                      </div>
                    )}

                    {!threadForm.image && (
                      <p className="text-xs font-medium text-rose-500">
                        Uploading a photo is compulsory before posting.
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={!canSubmitDiscussion}
                      className={`relative inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-5 py-4 text-sm font-bold text-white shadow-xl shadow-fuchsia-500/30 overflow-hidden animate-gradient ${
                        canSubmitDiscussion
                          ? 'transition-all hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-fuchsia-500/40'
                          : 'cursor-not-allowed blur-[1.5px] opacity-60'
                      }`}
                    >
                      <div className="absolute inset-0 animate-shimmer" />
                      <Send size={16} className="relative z-10" />
                      <span className="relative z-10">{submitting ? 'Posting...' : 'Post Discussion'}</span>
                    </button>
                  </form>
                )}
              </div>
            </aside>

            {/* Main Content - Discussions List */}
            <section className="space-y-5">
              {!canAccessDiscussions ? (
                <div className="rounded-[2rem] border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-8 text-center shadow-xl shadow-amber-500/10">
                  <h3 className="font-display text-2xl font-bold text-amber-800">
                    Discussion access is limited
                  </h3>
                  <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-amber-700">
                    Only student and admin accounts can open the discussion page and post replies.
                  </p>
                </div>
              ) : loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="animate-pulse rounded-[2rem] border border-violet-200 bg-white/80 backdrop-blur-sm p-6 shadow-lg">
                    <div className="mb-4 h-6 w-2/3 rounded-lg bg-gradient-to-r from-violet-100 to-fuchsia-100" />
                    <div className="mb-2 h-4 w-full rounded-lg bg-violet-50" />
                    <div className="mb-5 h-4 w-4/5 rounded-lg bg-fuchsia-50" />
                    <div className="h-28 rounded-2xl bg-gradient-to-r from-pink-50 to-violet-50" />
                  </div>
                ))
              ) : discussions.length === 0 ? (
                <div className="rounded-[2rem] border-2 border-dashed border-violet-300 bg-white/80 backdrop-blur-sm p-14 text-center shadow-xl shadow-violet-500/10">
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-500 shadow-lg shadow-violet-500/20">
                    <MessagesSquare size={34} />
                  </div>
                  <h3 className="font-display text-2xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                    No discussions yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-violet-500">
                    Start the first thread with a typed question, a snapped photo, or a voice note and let the community help.
                  </p>
                </div>
              ) : (
                discussions.map((discussion) => {
                  const replyForm = replyForms[discussion._id] || { content: '', image: null, audio: null };
                  const isDiscussionOwner = user?._id === discussion.author?._id;
                  const isEditing = editingDiscussionId === discussion._id;

                  return (
                    <article
                      key={discussion._id}
                      className="rounded-[2rem] border border-violet-200 bg-white/95 backdrop-blur-sm p-6 shadow-2xl shadow-violet-500/15 hover:shadow-fuchsia-500/20 transition-shadow duration-300"
                    >
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start gap-4">
                            <div
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg ${
                                discussion.author?.role === 'admin'
                                  ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/25'
                                  : 'bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 shadow-fuchsia-500/30'
                              }`}
                            >
                              {discussion.author?.role === 'admin' ? <Shield size={18} /> : <User size={18} />}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h2 className="font-display text-2xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                                    {discussion.title}
                                  </h2>
                                  <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${
                                    discussion.author?.role === 'admin'
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-violet-100 text-violet-600'
                                  }`}>
                                    {discussion.author?.role || 'student'}
                                  </span>
                                </div>
                                {isDiscussionOwner && (
                                  <div className="flex items-center gap-2">
                                    {isEditing ? (
                                      <button
                                        type="button"
                                        onClick={cancelEditingDiscussion}
                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                                      >
                                        <X size={13} />
                                        Cancel
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => startEditingDiscussion(discussion)}
                                        className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                                      >
                                        <Pencil size={13} />
                                        Edit
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteDiscussion(discussion._id)}
                                      disabled={deletingDiscussionId === discussion._id}
                                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                                    >
                                      <Trash2 size={13} />
                                      {deletingDiscussionId === discussion._id ? 'Deleting...' : 'Delete'}
                                    </button>
                                  </div>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-violet-500">
                                <span className="font-semibold text-violet-700">
                                  {discussion.author?.name || 'Anonymous'}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock3 size={14} />
                                  {formatDate(discussion.createdAt)}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-50 px-2 py-0.5 text-fuchsia-600 font-semibold">
                                  <MessageCircle size={14} />
                                  {discussion.replies?.length || 0}
                                </span>
                              </div>
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="space-y-4 rounded-[1.5rem] border-2 border-violet-200 bg-violet-50/40 p-4">
                              <input
                                className="w-full rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-sm text-violet-900 outline-none transition-all focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-100"
                                value={editForm.title}
                                maxLength={DISCUSSION_TITLE_MAX_LENGTH}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                              />
                              <textarea
                                className="min-h-[150px] w-full rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-sm text-violet-900 outline-none transition-all focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-100"
                                value={editForm.content}
                                maxLength={DISCUSSION_MESSAGE_MAX_LENGTH}
                                onChange={(e) => setEditForm((prev) => ({ ...prev, content: e.target.value }))}
                              />
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleUpdateDiscussion(discussion._id)}
                                  disabled={savingDiscussionId === discussion._id}
                                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-fuchsia-500/30 transition-all hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-fuchsia-500/40 disabled:opacity-60"
                                >
                                  <Send size={14} />
                                  {savingDiscussionId === discussion._id ? 'Saving...' : 'Save Changes'}
                                </button>
                              </div>
                            </div>
                          ) : discussion.content ? (
                            <p className="whitespace-pre-wrap text-[15px] leading-7 text-violet-700">
                              {discussion.content}
                            </p>
                          ) : null}

                          <MediaPreview
                            imageUrl={discussion.imageUrl}
                            audioUrl={discussion.audioUrl}
                            onImageClick={setPreviewImageUrl}
                          />
                        </div>
                      </div>

                      {/* Replies Section */}
                      <div className="mt-6 rounded-[1.5rem] border border-violet-200 bg-gradient-to-br from-violet-50/50 to-fuchsia-50/30 p-4">
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <h3 className="font-display text-lg font-bold bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                            Replies
                          </h3>
                          {canReply && (
                            <button
                              type="button"
                              onClick={() => setOpenReplyId((prev) => (prev === discussion._id ? '' : discussion._id))}
                              className="rounded-xl border-2 border-fuchsia-200 bg-white px-4 py-2 text-sm font-semibold text-fuchsia-700 transition-all hover:border-fuchsia-300 hover:bg-fuchsia-50 hover:shadow-md"
                            >
                              {openReplyId === discussion._id ? 'Close Reply' : 'Reply'}
                            </button>
                          )}
                        </div>

                        <div className="space-y-3">
                          {(discussion.replies || []).length === 0 ? (
                            <div className="rounded-2xl border-2 border-dashed border-violet-200 bg-white px-4 py-5 text-sm text-violet-500">
                              No replies yet. Be the first to help.
                            </div>
                          ) : (
                            discussion.replies.map((reply) => {
                              const isReplyOwner = user?._id === reply.author?._id;
                              return (
                              <div key={reply._id} className="rounded-2xl border border-violet-100 bg-white p-4 shadow-md hover:shadow-lg transition-shadow">
                                <div className="mb-3 flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md ${
                                        reply.author?.role === 'admin'
                                          ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                                          : 'bg-gradient-to-br from-violet-500 to-fuchsia-500'
                                      }`}
                                    >
                                      {reply.author?.role === 'admin' ? <Shield size={15} /> : <User size={15} />}
                                    </div>
                                    <div>
                                      <div className="text-sm font-semibold text-violet-800">
                                        {reply.author?.name || 'Anonymous'}
                                      </div>
                                      <div className="text-xs text-violet-500">{formatDate(reply.createdAt)}</div>
                                    </div>
                                  </div>
                                  {isReplyOwner && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteReply(discussion._id, reply._id)}
                                      disabled={deletingReplyId === reply._id}
                                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                                    >
                                      <Trash2 size={13} />
                                      {deletingReplyId === reply._id ? 'Deleting...' : 'Delete'}
                                    </button>
                                  )}
                                </div>

                                {reply.content && (
                                  <p className="mb-3 whitespace-pre-wrap text-sm leading-6 text-violet-700">
                                    {reply.content}
                                  </p>
                                )}

                                <MediaPreview
                                  imageUrl={reply.imageUrl}
                                  audioUrl={reply.audioUrl}
                                  onImageClick={setPreviewImageUrl}
                                />
                              </div>
                            );
                            })
                          )}
                        </div>

                        {/* Reply Form */}
                        {canReply && openReplyId === discussion._id && (
                          <div className="mt-4 space-y-4 rounded-[1.5rem] border-2 border-fuchsia-200 bg-white p-4 shadow-lg">
                            <textarea
                              className="min-h-[120px] w-full rounded-2xl border-2 border-violet-200 bg-violet-50/50 px-4 py-3 text-sm text-violet-900 outline-none transition-all focus:border-fuchsia-400 focus:bg-white focus:ring-4 focus:ring-fuchsia-100"
                              placeholder="Write a helpful reply, attach a corrected photo, or send a voice explanation."
                              value={replyForm.content}
                              maxLength={DISCUSSION_MESSAGE_MAX_LENGTH}
                              onChange={(e) => setReplyField(discussion._id, 'content', e.target.value)}
                            />
                            <div className="flex items-center justify-between gap-3 text-xs text-violet-500">
                              <span>Text is optional if you attach a photo or voice note.</span>
                              <span>{replyForm.content.length}/{DISCUSSION_MESSAGE_MAX_LENGTH}</span>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-fuchsia-200 bg-fuchsia-50 px-4 py-3 text-sm font-semibold text-fuchsia-700 transition-all hover:border-fuchsia-300 hover:bg-fuchsia-100 hover:shadow-md">
                                <ImageIcon size={16} className="text-fuchsia-500" />
                                Add Photo
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => setReplyField(discussion._id, 'image', e.target.files?.[0] || null)}
                                />
                              </label>

                              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3 text-sm font-semibold text-pink-700 transition-all hover:border-pink-300 hover:bg-pink-100 hover:shadow-md">
                                <Volume2 size={16} className="text-pink-500" />
                                Upload Audio
                                <input
                                  type="file"
                                  accept="audio/*"
                                  className="hidden"
                                  onChange={(e) => setReplyField(discussion._id, 'audio', e.target.files?.[0] || null)}
                                />
                              </label>
                            </div>

                            <VoiceRecorder
                              compact
                              disabled={replyingId === discussion._id}
                              onRecorded={(file) => setReplyField(discussion._id, 'audio', file)}
                            />

                            {(replyForm.image || replyForm.audio) && (
                              <div className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-fuchsia-50 p-3 text-sm text-violet-700">
                                {replyForm.image && <p className="flex items-center gap-2"><ImageIcon size={14} /> Photo ready: {replyForm.image.name}</p>}
                                {replyForm.audio && <p className="flex items-center gap-2 mt-1"><Volume2 size={14} /> Audio ready: {replyForm.audio.name}</p>}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => handleReply(discussion._id)}
                              disabled={replyingId === discussion._id}
                              className="relative inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-fuchsia-500/30 transition-all hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-fuchsia-500/40 disabled:opacity-60 overflow-hidden animate-gradient"
                            >
                              <div className="absolute inset-0 animate-shimmer" />
                              <Send size={15} className="relative z-10" />
                              <span className="relative z-10">{replyingId === discussion._id ? 'Sending...' : 'Send Reply'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </div>
        </div>
      </div>

      {previewImageUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewImageUrl('')}
        >
          <div className="relative max-h-full max-w-6xl">
            <button
              type="button"
              onClick={() => setPreviewImageUrl('')}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-3 py-2 text-sm font-semibold text-white transition hover:bg-black/80"
            >
              Close
            </button>
            <img
              src={previewImageUrl}
              alt="Full size discussion attachment"
              className="max-h-[90vh] max-w-full rounded-3xl object-contain shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}
