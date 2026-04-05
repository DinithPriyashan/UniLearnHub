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
} from 'lucide-react';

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
      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
        isRecording
          ? 'border-rose-300 bg-rose-50 text-rose-600'
          : 'border-teal-200 bg-teal-50 text-teal-700 hover:border-teal-300 hover:bg-teal-100'
      } ${compact ? 'px-3 py-2 text-xs' : ''}`}
    >
      {isRecording ? <MicOff size={compact ? 14 : 16} /> : <Mic size={compact ? 14 : 16} />}
      {isRecording ? 'Stop Recording' : compact ? 'Record Voice' : 'Record Voice Note'}
    </button>
  );
}

function MediaPreview({ imageUrl, audioUrl }) {
  if (!imageUrl && !audioUrl) return null;

  return (
    <div className="space-y-3">
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Discussion attachment"
          className="max-h-80 w-full rounded-2xl border border-slate-200 object-cover"
        />
      )}
      {audioUrl && (
        <div className="rounded-2xl border border-teal-100 bg-teal-50/80 p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal-700">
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

  const [threadForm, setThreadForm] = useState({
    title: '',
    content: '',
    image: null,
    audio: null,
  });

  const [replyForms, setReplyForms] = useState({});

  const canCreateThread = user?.role === 'student';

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

    setSubmitting(true);
    try {
      const formData = buildFormData(threadForm);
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
    setReplyingId(discussionId);
    try {
      const formData = buildFormData(current);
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

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.12),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(244,114,182,0.12),_transparent_24%),linear-gradient(180deg,_#f8fafc_0%,_#ffffff_52%,_#f8fafc_100%)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-950 px-6 py-10 text-white shadow-[0_30px_120px_-40px_rgba(15,23,42,0.8)] sm:px-10">
          <div className="absolute inset-0 opacity-60">
            <div className="absolute -left-16 top-0 h-56 w-56 rounded-full bg-teal-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
          </div>
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-teal-200">
                <Sparkles size={15} />
                Student help room
              </div>
              <div className="space-y-3">
                <h1 className="max-w-3xl font-display text-4xl font-black tracking-tight text-white sm:text-5xl">
                  Discussions
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                  Share a snapped question, ask for help with a diagram, or send a quick voice note.
                  Students can open threads, and both students and admins can reply.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-2 font-semibold text-teal-200">
                  {discussionCountLabel}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-semibold text-slate-200">
                  Photo and voice attachments enabled
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fetchDiscussions(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 self-start rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-60 lg:self-auto"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </section>

        <div className="mt-8 grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-[0_25px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/25">
                  <PlusCircle size={22} />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-800">Start A Discussion</h2>
                  <p className="text-sm text-slate-500">Students can open a new help thread here.</p>
                </div>
              </div>

              {!canCreateThread ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  {user?.role === 'admin'
                    ? 'Admins can review and reply to discussions, but only students can start new threads.'
                    : 'Please sign in as a student account to open a new discussion.'}
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleCreateDiscussion}>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                      Title
                    </label>
                    <input
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-100"
                      placeholder="Example: Can someone explain this integration step?"
                      value={threadForm.title}
                      onChange={(e) => setThreadForm((prev) => ({ ...prev, title: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
                      Message
                    </label>
                    <textarea
                      className="min-h-[150px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-100"
                      placeholder="Add context, what you tried, or what part is confusing."
                      value={threadForm.content}
                      onChange={(e) => setThreadForm((prev) => ({ ...prev, content: e.target.value }))}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-fuchsia-300 hover:bg-fuchsia-50">
                      <ImageIcon size={16} className="text-fuchsia-500" />
                      Add Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setThreadForm((prev) => ({ ...prev, image: e.target.files?.[0] || null }))}
                      />
                    </label>

                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-sky-300 hover:bg-sky-50">
                      <Volume2 size={16} className="text-sky-500" />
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
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                      {threadForm.image && <p>Photo ready: {threadForm.image.name}</p>}
                      {threadForm.audio && <p>Audio ready: {threadForm.audio.name}</p>}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-teal-500/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
                  >
                    <Send size={16} />
                    {submitting ? 'Posting...' : 'Post Discussion'}
                  </button>
                </form>
              )}
            </div>
          </aside>

          <section className="space-y-5">
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-4 h-6 w-2/3 rounded-lg bg-slate-100" />
                  <div className="mb-2 h-4 w-full rounded-lg bg-slate-100" />
                  <div className="mb-5 h-4 w-4/5 rounded-lg bg-slate-100" />
                  <div className="h-28 rounded-2xl bg-slate-100" />
                </div>
              ))
            ) : discussions.length === 0 ? (
              <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/80 p-14 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-50 text-teal-500">
                  <MessagesSquare size={34} />
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-800">No discussions yet</h3>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Start the first thread with a typed question, a snapped photo, or a voice note and let the community help.
                </p>
              </div>
            ) : (
              discussions.map((discussion) => {
                const replyForm = replyForms[discussion._id] || { content: '', image: null, audio: null };

                return (
                  <article
                    key={discussion._id}
                    className="rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-[0_25px_80px_-50px_rgba(15,23,42,0.35)]"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start gap-4">
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg ${
                              discussion.author?.role === 'admin'
                                ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/20'
                                : 'bg-gradient-to-br from-teal-500 to-emerald-500 shadow-teal-500/20'
                            }`}
                          >
                            {discussion.author?.role === 'admin' ? <Shield size={18} /> : <User size={18} />}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="font-display text-2xl font-bold text-slate-800">
                                {discussion.title}
                              </h2>
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                                {discussion.author?.role || 'student'}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                              <span className="font-semibold text-slate-700">
                                {discussion.author?.name || 'Anonymous'}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock3 size={14} />
                                {formatDate(discussion.createdAt)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MessageCircle size={14} />
                                {discussion.replies?.length || 0} replies
                              </span>
                            </div>
                          </div>
                        </div>

                        {discussion.content && (
                          <p className="whitespace-pre-wrap text-[15px] leading-7 text-slate-600">
                            {discussion.content}
                          </p>
                        )}

                        <MediaPreview imageUrl={discussion.imageUrl} audioUrl={discussion.audioUrl} />
                      </div>
                    </div>

                    <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="font-display text-lg font-bold text-slate-800">Replies</h3>
                        <button
                          type="button"
                          onClick={() => setOpenReplyId((prev) => (prev === discussion._id ? '' : discussion._id))}
                          className="rounded-xl border border-teal-200 bg-white px-4 py-2 text-sm font-semibold text-teal-700 transition hover:border-teal-300 hover:bg-teal-50"
                        >
                          {openReplyId === discussion._id ? 'Close Reply' : 'Reply'}
                        </button>
                      </div>

                      <div className="space-y-3">
                        {(discussion.replies || []).length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-5 text-sm text-slate-500">
                            No replies yet. Be the first to help.
                          </div>
                        ) : (
                          discussion.replies.map((reply) => (
                            <div key={reply._id} className="rounded-2xl border border-white bg-white p-4 shadow-sm">
                              <div className="mb-3 flex items-center gap-3">
                                <div
                                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${
                                    reply.author?.role === 'admin'
                                      ? 'bg-gradient-to-br from-amber-400 to-orange-500'
                                      : 'bg-gradient-to-br from-sky-500 to-indigo-500'
                                  }`}
                                >
                                  {reply.author?.role === 'admin' ? <Shield size={15} /> : <User size={15} />}
                                </div>
                                <div>
                                  <div className="text-sm font-semibold text-slate-800">
                                    {reply.author?.name || 'Anonymous'}
                                  </div>
                                  <div className="text-xs text-slate-500">{formatDate(reply.createdAt)}</div>
                                </div>
                              </div>

                              {reply.content && (
                                <p className="mb-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                  {reply.content}
                                </p>
                              )}

                              <MediaPreview imageUrl={reply.imageUrl} audioUrl={reply.audioUrl} />
                            </div>
                          ))
                        )}
                      </div>

                      {openReplyId === discussion._id && (
                        <div className="mt-4 space-y-4 rounded-[1.5rem] border border-teal-100 bg-white p-4">
                          <textarea
                            className="min-h-[120px] w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-100"
                            placeholder="Write a helpful reply, attach a corrected photo, or send a voice explanation."
                            value={replyForm.content}
                            onChange={(e) => setReplyField(discussion._id, 'content', e.target.value)}
                          />

                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-fuchsia-300 hover:bg-fuchsia-50">
                              <ImageIcon size={16} className="text-fuchsia-500" />
                              Add Photo
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => setReplyField(discussion._id, 'image', e.target.files?.[0] || null)}
                              />
                            </label>

                            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-sky-300 hover:bg-sky-50">
                              <Volume2 size={16} className="text-sky-500" />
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
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
                              {replyForm.image && <p>Photo ready: {replyForm.image.name}</p>}
                              {replyForm.audio && <p>Audio ready: {replyForm.audio.name}</p>}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleReply(discussion._id)}
                            disabled={replyingId === discussion._id}
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:opacity-60"
                          >
                            <Send size={15} />
                            {replyingId === discussion._id ? 'Sending...' : 'Send Reply'}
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
  );
}
