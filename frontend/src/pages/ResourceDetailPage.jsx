import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Download, Shield, ShoppingCart, AlertTriangle, History,
  TrendingUp, BarChart2, Star, Lock, CheckCircle, Eye,
  FileText, GraduationCap, Clock, ChevronDown, ChevronUp,
  Sparkles, ArrowLeft, Tag, MessageSquare, ThumbsUp,
  User, Calendar, Loader, ExternalLink, Share2, BookOpen,
  Award, Zap, File, Image, Heart, Flag, Send, X, Info,
  TrendingDown, Target, Brain, Lightbulb, ZoomIn,
  ZoomOut, Download as DownloadIcon, FileCheck
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
  RadialBarChart, RadialBar
} from 'recharts';

// ═══════════════════════════════════════════════════════════════════════════
// Constants
// ═══════════════════════════════════════════════════════════════════════════

const COLORS = ['#a855f7', '#d946ef', '#ec4899', '#f472b6', '#c084fc'];

const TYPE_STYLES = {
  lecture_note: {
    bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200',
    gradient: 'from-violet-500 to-purple-600', icon: '📝', label: 'Lecture Note',
    strip: 'from-violet-400 to-purple-500',
  },
  past_paper: {
    bg: 'bg-fuchsia-50', text: 'text-fuchsia-600', border: 'border-fuchsia-200',
    gradient: 'from-fuchsia-500 to-pink-600', icon: '📄', label: 'Past Paper',
    strip: 'from-fuchsia-400 to-pink-500',
  },
  slide: {
    bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200',
    gradient: 'from-purple-500 to-fuchsia-600', icon: '🖥️', label: 'Slide',
    strip: 'from-purple-400 to-fuchsia-500',
  },
  assignment: {
    bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-200',
    gradient: 'from-pink-500 to-rose-600', icon: '📋', label: 'Assignment',
    strip: 'from-pink-400 to-rose-500',
  },
  solution: {
    bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200',
    gradient: 'from-indigo-500 to-purple-600', icon: '✅', label: 'Solution',
    strip: 'from-indigo-400 to-purple-500',
  },
  other: {
    bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200',
    gradient: 'from-gray-500 to-slate-600', icon: '📎', label: 'Other',
    strip: 'from-gray-400 to-slate-500',
  },
};

const ttStyle = {
  background: 'linear-gradient(135deg, #fdf4ff 0%, #fae8ff 100%)',
  border: '1px solid #f0abfc',
  color: '#86198f',
  fontSize: 12,
  borderRadius: 12,
  boxShadow: '0 10px 25px -5px rgba(192, 132, 252, 0.15)',
  padding: '10px 14px',
};

// ═══════════════════════════════════════════════════════════════════════════
// Preview Modal Component (Option 1 - Enhanced File Info Card)
// ═══════════════════════════════════════════════════════════════════════════

function PreviewModal({ resource, onClose, onDownload }) {
  const [zoom, setZoom] = useState(100);

  const handleZoom = (delta) => {
    setZoom(prev => Math.max(50, Math.min(200, prev + delta)));
  };

  // Determine file type icon and color
  const getFileIcon = () => {
    const fileName = resource.fileName || '';
    const fileType = resource.fileType || '';
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (fileType.includes('pdf') || extension === 'pdf') {
      return { icon: FileText, color: 'text-rose-500', bg: 'bg-rose-50', label: 'PDF Document', bgDark: 'bg-rose-100' };
    } else if (fileType.includes('word') || extension === 'doc' || extension === 'docx') {
      return { icon: FileText, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Word Document', bgDark: 'bg-blue-100' };
    } else if (fileType.includes('presentation') || extension === 'ppt' || extension === 'pptx') {
      return { icon: FileText, color: 'text-orange-500', bg: 'bg-orange-50', label: 'PowerPoint', bgDark: 'bg-orange-100' };
    } else if (fileType.includes('image') || extension === 'jpg' || extension === 'jpeg' || extension === 'png') {
      return { icon: Image, color: 'text-green-500', bg: 'bg-green-50', label: 'Image File', bgDark: 'bg-green-100' };
    } else {
      return { icon: File, color: 'text-gray-500', bg: 'bg-gray-50', label: 'Document', bgDark: 'bg-gray-100' };
    }
  };

  const fileInfo = getFileIcon();
  const FileIcon = fileInfo.icon;

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown';
    const kb = bytes / 1024;
    const mb = kb / 1024;
    if (mb >= 1) return `${mb.toFixed(2)} MB`;
    return `${kb.toFixed(2)} KB`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-fuchsia-50">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={`w-10 h-10 rounded-xl ${fileInfo.bg} flex items-center justify-center`}>
              <FileIcon size={20} className={fileInfo.color} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-violet-900 truncate">{resource.title}</h3>
              <p className="text-xs text-violet-500 truncate">{resource.fileName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-violet-100 rounded-lg transition-colors shrink-0"
          >
            <X size={20} className="text-violet-600" />
          </button>
        </div>

        {/* Preview Area */}
        <div className="flex-1 overflow-auto bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center relative p-8">
          <div 
            style={{
              transform: `scale(${zoom / 100})`,
              transition: 'transform 0.2s ease-out',
            }}
            className="origin-center w-full max-w-2xl"
          >
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
              {/* File Preview Card */}
              <div className="text-center space-y-6">
                {/* Large Icon */}
                <div className={`w-24 h-24 mx-auto rounded-2xl ${fileInfo.bg} flex items-center justify-center shadow-lg`}>
                  <FileIcon size={48} className={fileInfo.color} />
                </div>

                {/* File Info */}
                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-gray-900">{resource.title}</h4>
                  <p className="text-sm text-gray-500">{fileInfo.label}</p>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  {/* File Type */}
                  <div className="bg-violet-50 rounded-xl p-4 border border-violet-100 hover:border-violet-200 transition-colors">
                    <div className="flex items-center gap-2 justify-center mb-2">
                      <FileText size={16} className="text-violet-600" />
                      <span className="text-xs font-semibold text-violet-600 uppercase">File Type</span>
                    </div>
                    <p className="text-sm font-bold text-violet-900">
                      {resource.fileName?.split('.').pop()?.toUpperCase() || 'Unknown'}
                    </p>
                  </div>

                  {/* File Size */}
                  <div className="bg-fuchsia-50 rounded-xl p-4 border border-fuchsia-100 hover:border-fuchsia-200 transition-colors">
                    <div className="flex items-center gap-2 justify-center mb-2">
                      <Download size={16} className="text-fuchsia-600" />
                      <span className="text-xs font-semibold text-fuchsia-600 uppercase">File Size</span>
                    </div>
                    <p className="text-sm font-bold text-fuchsia-900">
                      {formatFileSize(resource.fileSize)}
                    </p>
                  </div>

                  {/* Module */}
                  <div className="bg-pink-50 rounded-xl p-4 border border-pink-100 hover:border-pink-200 transition-colors">
                    <div className="flex items-center gap-2 justify-center mb-2">
                      <GraduationCap size={16} className="text-pink-600" />
                      <span className="text-xs font-semibold text-pink-600 uppercase">Module</span>
                    </div>
                    <p className="text-sm font-bold text-pink-900">{resource.module}</p>
                  </div>

                  {/* Resource Type */}
                  <div className="bg-purple-50 rounded-xl p-4 border border-purple-100 hover:border-purple-200 transition-colors">
                    <div className="flex items-center gap-2 justify-center mb-2">
                      <BookOpen size={16} className="text-purple-600" />
                      <span className="text-xs font-semibold text-purple-600 uppercase">Type</span>
                    </div>
                    <p className="text-sm font-bold text-purple-900">
                      {TYPE_STYLES[resource.type]?.label || 'Other'}
                    </p>
                  </div>
                </div>

                {/* Additional Info Section */}
                <div className="pt-4 space-y-3">
                  {/* Description */}
                  {resource.description && (
                    <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-xl p-4 border border-violet-100">
                      <p className="text-xs font-semibold text-violet-700 mb-2 flex items-center gap-2 justify-center">
                        <Info size={14} />
                        Description
                      </p>
                      <p className="text-sm text-violet-900 leading-relaxed line-clamp-3">
                        {resource.description}
                      </p>
                    </div>
                  )}

                  {/* Tags */}
                  {resource.moduleTags && resource.moduleTags.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-700 flex items-center gap-2 justify-center">
                        <Tag size={14} />
                        Topics & Tags
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {resource.moduleTags.map(tag => (
                          <span 
                            key={tag}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-100 text-violet-700 text-xs font-medium border border-violet-200 hover:border-violet-300 transition-colors"
                          >
                            <Tag size={10} />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Stats Row */}
                <div className="flex items-center justify-center gap-6 pt-6 border-t border-gray-200">
                  {/* Downloads */}
                  <div className="text-center group">
                    <div className="flex items-center gap-1 text-violet-600 justify-center mb-1 group-hover:text-violet-700 transition-colors">
                      <Download size={14} />
                      <span className="text-xs font-semibold uppercase">Downloads</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {resource.downloads?.toLocaleString() || '0'}
                    </p>
                  </div>

                  <div className="w-px h-10 bg-gray-200" />

                  {/* Rating */}
                  <div className="text-center group">
                    <div className="flex items-center gap-1 text-fuchsia-600 justify-center mb-1 group-hover:text-fuchsia-700 transition-colors">
                      <Star size={14} />
                      <span className="text-xs font-semibold uppercase">Rating</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {resource.avgRating?.toFixed(1) || 'N/A'}
                    </p>
                  </div>

                  <div className="w-px h-10 bg-gray-200" />

                  {/* Views */}
                  <div className="text-center group">
                    <div className="flex items-center gap-1 text-pink-600 justify-center mb-1 group-hover:text-pink-700 transition-colors">
                      <Eye size={14} />
                      <span className="text-xs font-semibold uppercase">Views</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {resource.views?.toLocaleString() || '0'}
                    </p>
                  </div>
                </div>

                {/* Year & Semester Info */}
                <div className="flex items-center justify-center gap-4 pt-4">
                  <div className="text-center px-4 py-2 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="text-xs text-gray-600 font-medium">Year</p>
                    <p className="text-lg font-bold text-gray-900">{resource.year}</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="text-xs text-gray-600 font-medium">Semester</p>
                    <p className="text-lg font-bold text-gray-900">{resource.semester}</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-lg bg-gray-50 border border-gray-200">
                    <p className="text-xs text-gray-600 font-medium">Faculty</p>
                    <p className="text-sm font-bold text-gray-900">{resource.faculty}</p>
                  </div>
                </div>

                {/* Download Notice */}
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200 mt-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-amber-900 mb-1">
                        Full Content Not Available
                      </p>
                      <p className="text-xs text-amber-700 leading-relaxed">
                        This is a file preview showing resource information. Click "Download Now" to access the complete file and view all content.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-violet-100 bg-gray-50 flex-wrap gap-3">
          {/* Zoom Controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleZoom(-10)}
              className="p-2 hover:bg-violet-100 rounded-lg transition-colors text-violet-600 disabled:opacity-50 disabled:cursor-not-allowed hover:disabled:bg-transparent"
              disabled={zoom <= 50}
              title="Zoom Out"
            >
              <ZoomOut size={18} />
            </button>
            <span className="text-sm font-medium text-violet-800 w-14 text-center">
              {zoom}%
            </span>
            <button
              onClick={() => handleZoom(10)}
              className="p-2 hover:bg-violet-100 rounded-lg transition-colors text-violet-600 disabled:opacity-50 disabled:cursor-not-allowed hover:disabled:bg-transparent"
              disabled={zoom >= 200}
              title="Zoom In"
            >
              <ZoomIn size={18} />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg border-2 border-violet-200 text-violet-700 font-semibold hover:bg-violet-50 hover:border-violet-300 transition-all duration-200 text-sm"
            >
              Close Preview
            </button>
            <button
              onClick={() => {
                onDownload();
                onClose();
              }}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold hover:shadow-lg hover:shadow-fuchsia-500/30 transition-all duration-200 flex items-center gap-2 text-sm"
            >
              <Download size={16} />
              Download Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Helper Components
// ═══════════════════════════════════════════════════════════════════════════

function FadeIn({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function TrustScoreRing({ score }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 70 ? '#d946ef' : score >= 40 ? '#f0abfc' : '#fda4af';

  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50" cy="50" r={radius}
          fill="none" stroke="#fae8ff" strokeWidth="6"
        />
        <circle
          cx="50" cy="50" r={radius}
          fill="none" stroke={color} strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
          style={{
            filter: 'drop-shadow(0 0 8px rgba(217, 70, 239, 0.3))',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-display font-extrabold bg-gradient-to-br from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
          {score}
        </span>
        <span className="text-[10px] text-fuchsia-500 font-medium">Trust Score</span>
      </div>
    </div>
  );
}

function StarRating({ value, onChange, size = 28, interactive = true }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          type="button"
          onClick={() => interactive && onChange?.(s)}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
          disabled={!interactive}
          className={`transition-all duration-200 ${
            interactive ? 'hover:scale-125 cursor-pointer' : 'cursor-default'
          }`}
        >
          <Star
            size={size}
            className={`transition-colors duration-200 ${
              s <= (hover || value)
                ? 'text-fuchsia-400 fill-fuchsia-400'
                : 'text-violet-200'
            }`}
            style={
              s <= (hover || value)
                ? { filter: 'drop-shadow(0 2px 4px rgba(217, 70, 239, 0.3))' }
                : {}
            }
          />
        </button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Exam Pattern Analysis Component
// ═══════════════════════════════════════════════════════════════════════════

function ExamPatternAnalysis({ analysis, onClose }) {
  const [activeTab, setActiveTab] = useState('topics');

  const tabs = [
    { id: 'topics', label: 'Topics', icon: BookOpen },
    { id: 'types', label: 'Question Types', icon: FileText },
    { id: 'difficulty', label: 'Difficulty', icon: BarChart2 },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
  ];

  return (
    <FadeIn>
      <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-violet-50 bg-gradient-to-r from-fuchsia-50/50 via-pink-50/30 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shadow-md shadow-fuchsia-500/20">
                <TrendingUp size={18} className="text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-violet-900">
                  Exam Pattern Analysis
                </h3>
                <p className="text-violet-500 text-xs">
                  Based on {analysis.totalPapersAnalyzed || 1} past paper(s)
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-violet-50 flex items-center justify-center text-violet-400 hover:text-violet-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-5 border-b border-violet-50 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-medium text-sm transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-fuchsia-600 shadow-sm border-x border-t border-violet-100'
                  : 'text-violet-500 hover:text-violet-700 hover:bg-violet-50/50'
              }`}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Topics Tab */}
          {activeTab === 'topics' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={16} className="text-fuchsia-500" />
                <h4 className="text-sm font-semibold text-violet-800">
                  Most Frequently Tested Topics
                </h4>
              </div>

              {analysis.topicFrequency && analysis.topicFrequency.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={analysis.topicFrequency.slice(0, 8)}>
                      <XAxis
                        dataKey="topic"
                        tick={{ fill: '#7c3aed', fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#7c3aed', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={ttStyle}
                        cursor={{ fill: 'rgba(168,85,247,0.05)' }}
                      />
                      <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                        {analysis.topicFrequency.slice(0, 8).map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Top topics list */}
                  <div className="grid gap-2 mt-4">
                    {analysis.topicFrequency.slice(0, 5).map((item, idx) => {
                      const maxCount = Math.max(...analysis.topicFrequency.map(t => t.count));
                      const percentage = (item.count / maxCount) * 100;
                      
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-violet-50/50 to-transparent border border-violet-100 hover:border-fuchsia-200 transition-colors"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div 
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-sm shrink-0"
                              style={{ background: COLORS[idx % COLORS.length] }}
                            >
                              {idx + 1}
                            </div>
                            <span className="text-sm font-medium text-violet-800 truncate">
                              {item.topic}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <div className="h-2 w-24 bg-violet-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-fuchsia-600 min-w-[2rem] text-right">
                              {item.count}x
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-violet-500">
                  <BarChart2 size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No topic data available yet</p>
                  <p className="text-xs mt-1 text-violet-400">Analysis will be generated from uploaded content</p>
                </div>
              )}
            </div>
          )}

          {/* Question Types Tab */}
          {activeTab === 'types' && (
            <div className="space-y-4">
              {analysis.questionTypes && analysis.questionTypes.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={analysis.questionTypes}
                          dataKey="count"
                          nameKey="type"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={({ type, percent }) =>
                            `${type}: ${(percent * 100).toFixed(0)}%`
                          }
                          labelLine={{ stroke: '#a855f7', strokeWidth: 1 }}
                        >
                          {analysis.questionTypes.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={ttStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2">
                    {analysis.questionTypes.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-xl bg-violet-50/50 border border-violet-100 hover:border-fuchsia-200 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full shadow-sm"
                            style={{ background: COLORS[idx % COLORS.length] }}
                          />
                          <span className="text-sm font-medium text-violet-800">
                            {item.type}
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-fuchsia-600">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-violet-500">
                  <FileText size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No question type data available</p>
                </div>
              )}
            </div>
          )}

          {/* Difficulty Tab */}
          {activeTab === 'difficulty' && (
            <div className="space-y-4">
              {analysis.difficultyDistribution && analysis.difficultyDistribution.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={analysis.difficultyDistribution} layout="vertical">
                      <XAxis 
                        type="number" 
                        tick={{ fill: '#7c3aed', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="level"
                        tick={{ fill: '#7c3aed', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip contentStyle={ttStyle} />
                      <Bar dataKey="percentage" radius={[0, 10, 10, 0]}>
                        {analysis.difficultyDistribution.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  <div className="grid grid-cols-3 gap-3 mt-6">
                    {analysis.difficultyDistribution.map((item, idx) => (
                      <div 
                        key={idx}
                        className="text-center p-4 rounded-xl bg-gradient-to-br from-violet-50 to-fuchsia-50 border border-violet-100"
                      >
                        <div 
                          className="w-12 h-12 mx-auto rounded-xl flex items-center justify-center text-white font-bold mb-2 shadow-md"
                          style={{ background: COLORS[idx % COLORS.length] }}
                        >
                          {item.percentage}%
                        </div>
                        <p className="text-sm font-semibold text-violet-800">{item.level}</p>
                        <p className="text-xs text-violet-500 mt-0.5">{item.count || 0} questions</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-violet-500">
                  <Target size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No difficulty data available</p>
                </div>
              )}
            </div>
          )}

          {/* Trends Tab */}
          {activeTab === 'trends' && (
            <div className="space-y-4">
              {analysis.yearTrends && analysis.yearTrends.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={analysis.yearTrends}>
                      <XAxis
                        dataKey="year"
                        tick={{ fill: '#7c3aed', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        tick={{ fill: '#7c3aed', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip contentStyle={ttStyle} />
                      <Line 
                        type="monotone" 
                        dataKey="count" 
                        stroke="#d946ef" 
                        strokeWidth={3}
                        dot={{ fill: '#d946ef', r: 5 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
                    {analysis.yearTrends.slice(-6).map((item, idx) => (
                      <div 
                        key={idx}
                        className="p-3 rounded-xl bg-violet-50 border border-violet-100 hover:border-fuchsia-200 transition-colors"
                      >
                        <p className="text-xs text-violet-500 mb-1">Year/Sem</p>
                        <p className="text-sm font-bold text-violet-800">{item.year}</p>
                        <p className="text-xs text-fuchsia-600 mt-1">{item.count} papers</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-violet-500">
                  <TrendingUp size={48} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No trend data available</p>
                </div>
              )}
            </div>
          )}

          {/* AI Summary */}
          {analysis.summary && (
            <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-fuchsia-50 to-pink-50 border border-fuchsia-200 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shrink-0 shadow-md">
                  <Brain size={14} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-fuchsia-800 mb-1 flex items-center gap-2">
                    <Lightbulb size={14} />
                    AI Study Recommendation
                  </p>
                  <p className="text-sm text-fuchsia-700 leading-relaxed">
                    {analysis.summary}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </FadeIn>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Download Helper
// ═══════════════════════════════════════════════════════════════════════════

const triggerDownload = async (resourceId, fileName) => {
  const token = localStorage.getItem('unilearn_token');
  const res = await fetch(`/api/resources/${resourceId}/download`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.message || 'Download failed');
  }
  
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'resource';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

// ═══════════════════════════════════════════════════════════════════════════
// Loading Skeleton
// ═══════════════════════════════════════════════════════════════════════════

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50/30 via-fuchsia-50/20 to-pink-50/30">
      <div className="bg-gradient-to-b from-violet-50/80 to-white/95 border-b border-violet-100/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-32 bg-gradient-to-r from-violet-100 to-fuchsia-100 rounded-lg" />
            <div className="h-10 w-3/4 bg-gradient-to-r from-violet-100 to-fuchsia-100 rounded-lg" />
            <div className="h-5 w-full bg-violet-50 rounded-lg" />
            <div className="h-5 w-2/3 bg-fuchsia-50 rounded-lg" />
            <div className="flex gap-3 pt-4">
              <div className="h-12 w-40 bg-gradient-to-r from-violet-100 to-fuchsia-100 rounded-xl" />
              <div className="h-12 w-32 bg-violet-50 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid md:grid-cols-[1fr,300px] gap-8">
          <div className="space-y-6">
            <div className="h-48 bg-white/80 backdrop-blur rounded-2xl border border-violet-100 animate-pulse" />
            <div className="h-32 bg-white/80 backdrop-blur rounded-2xl border border-fuchsia-100 animate-pulse" />
          </div>
          <div className="h-64 bg-white/80 backdrop-blur rounded-2xl border border-pink-100 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════════════════════

export default function ResourceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, cart, addToCart } = useAuth();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [showVersions, setShowVersions] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Fetch resource details
  useEffect(() => {
    const fetchResource = async () => {
      try {
        const res = await axios.get(`/api/resources/${id}`);
        setResource(res.data.resource);
        
        // Record view
        if (user) {
          axios.post(`/api/resources/${id}/view`).catch(() => {});
        }
      } catch (error) {
        console.error('Error fetching resource:', error);
        toast.error('Failed to load resource');
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [id, user]);

  // Handle download
  const handleDownload = async () => {
    if (!user) {
      toast.error('Please login to download');
      navigate('/login');
      return;
    }

    setDownloading(true);
    try {
      await triggerDownload(id, resource.fileName);
      toast.success('Download started!');
      
      // Update local download count
      setResource(prev => ({
        ...prev,
        downloads: (prev.downloads || 0) + 1,
      }));
    } catch (err) {
      console.error('Download error:', err);
      toast.error(err.message || 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  // Handle rating submission
  const handleRate = async () => {
    if (!user) {
      toast.error('Please login to rate');
      navigate('/login');
      return;
    }

    if (!userRating) {
      toast.error('Please select a rating');
      return;
    }

    setSubmittingRating(true);
    try {
      const res = await axios.post(`/api/resources/${id}/rate`, {
        rating: userRating,
        comment: ratingComment,
      });

      setResource(prev => ({
        ...prev,
        avgRating: res.data.avgRating,
        trustScore: res.data.trustScore,
        ratings: res.data.ratings || prev.ratings,
      }));

      toast.success('Rating submitted successfully!');
      setUserRating(0);
      setRatingComment('');
    } catch (error) {
      console.error('Rating error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  // Handle report
  const handleReport = async () => {
    if (!user) {
      toast.error('Please login to report');
      navigate('/login');
      return;
    }

    const reason = prompt('Please enter the reason for reporting this resource:');
    if (!reason || reason.trim() === '') return;

    try {
      await axios.post(`/api/resources/${id}/report`, { 
        reason: reason.trim() 
      });
      toast.success('Report submitted. We will review it shortly.');
    } catch (error) {
      console.error('Report error:', error);
      toast.error('Failed to submit report');
    }
  };

  // Load exam pattern analysis
  const loadAnalysis = async () => {
    if (!user) {
      toast.error('Please login to view analysis');
      navigate('/login');
      return;
    }

    setLoadingAnalysis(true);
    try {
      const res = await axios.get(`/api/analytics/exam-pattern/${id}`);
      setAnalysis(res.data.analysis);
      setShowAnalysis(true);
      toast.success('Analysis loaded successfully!');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error(error.response?.data?.message || 'Failed to load analysis');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Handle add to cart
  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please login to add to cart');
      navigate('/login');
      return;
    }

    addToCart(resource);
    toast.success('Added to cart!');
  };

  // Loading state
  if (loading) return <DetailSkeleton />;

  // Not found state
  if (!resource) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 bg-gradient-to-br from-violet-50/30 via-fuchsia-50/20 to-pink-50/30">
        <FadeIn>
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center shadow-lg shadow-violet-500/10">
              <FileText size={36} className="text-violet-400" />
            </div>
            <h2 className="text-2xl font-display font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              Resource not found
            </h2>
            <p className="text-violet-500">This resource may have been removed or doesn't exist.</p>
            <Link
              to="/resources"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white font-semibold text-sm shadow-lg shadow-fuchsia-500/25 hover:shadow-xl hover:shadow-fuchsia-500/40 hover:-translate-y-0.5 transition-all duration-300"
            >
              <ArrowLeft size={14} /> Back to Resources
            </Link>
          </div>
        </FadeIn>
      </div>
    );
  }

  const ts = TYPE_STYLES[resource.type] || TYPE_STYLES.other;
  const isPurchased = resource.isPremium && user?.purchasedResources?.some(p => (p._id || p) === id);
  const canDownload = !resource.isPremium || isPurchased;
  const alreadyInCart = cart.some(c => c._id === resource._id);

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 20px rgba(217, 70, 239, 0.3); }
          50% { box-shadow: 0 0 40px rgba(217, 70, 239, 0.5), 0 0 60px rgba(168, 85, 247, 0.3); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-gradient { 
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite; 
        }
        .glow-effect { animation: glow-pulse 3s ease-in-out infinite; }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>

      {/* Preview Modal */}
      {showPreview && resource && (
        <PreviewModal
          resource={resource}
          onClose={() => setShowPreview(false)}
          onDownload={handleDownload}
        />
      )}

      <div className="min-h-screen bg-gradient-to-br from-violet-50/30 via-fuchsia-50/20 to-pink-50/30">
        {/* Hero Header */}
        <div className="relative overflow-hidden border-b border-violet-100/50 backdrop-blur-sm">
          <div className={`absolute inset-0 bg-gradient-to-br ${ts.bg} opacity-60`} />
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-white/80 backdrop-blur-sm" />
          
          <div className="absolute inset-0 -z-10 opacity-10" style={{
            backgroundImage: 'radial-gradient(circle, #c084fc 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }} />
          
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-gradient-to-br from-violet-300/30 to-fuchsia-300/30 rounded-full blur-3xl pointer-events-none animate-float" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-pink-300/20 to-fuchsia-300/20 rounded-full blur-3xl pointer-events-none animate-float" style={{ animationDelay: '3s' }} />

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <FadeIn>
              <Link
                to="/resources"
                className="inline-flex items-center gap-2 text-sm text-violet-600 hover:text-fuchsia-600 font-medium mb-6 group transition-colors"
              >
                <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                Back to Resources
              </Link>
            </FadeIn>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Left: Main Info */}
              <div className="flex-1 space-y-5">
                <FadeIn delay={50}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl ${ts.bg} ${ts.text} border ${ts.border} shadow-sm backdrop-blur-sm`}>
                      {ts.icon} {ts.label}
                    </span>
                    {resource.isVerified && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-violet-50 text-violet-700 border border-violet-200 shadow-sm backdrop-blur-sm">
                        <Shield size={12} className="fill-violet-200" /> Verified
                      </span>
                    )}
                    {resource.isPremium && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 shadow-sm backdrop-blur-sm">
                        <Lock size={12} /> Premium · LKR {resource.price}
                      </span>
                    )}
                  </div>
                </FadeIn>

                <FadeIn delay={100}>
                  <h1 className="text-3xl sm:text-4xl font-display font-extrabold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 bg-clip-text text-transparent tracking-tight leading-tight">
                    {resource.title}
                  </h1>
                </FadeIn>

                {resource.description && (
                  <FadeIn delay={150}>
                    <p className="text-violet-600 text-base leading-relaxed">
                      {resource.description}
                    </p>
                  </FadeIn>
                )}

                <FadeIn delay={200}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-100 backdrop-blur-sm shadow-sm">
                      <GraduationCap size={13} /> {resource.module}
                    </span>
                    <span className="text-sm text-violet-500 flex items-center gap-1.5">
                      <BookOpen size={13} /> {resource.faculty}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-fuchsia-300" />
                    <span className="text-sm text-violet-500">Year {resource.year}</span>
                    <span className="w-1 h-1 rounded-full bg-fuchsia-300" />
                    <span className="text-sm text-violet-500">Sem {resource.semester}</span>
                  </div>
                </FadeIn>

                {resource.moduleTags?.length > 0 && (
                  <FadeIn delay={250}>
                    <div className="flex flex-wrap gap-2">
                      {resource.moduleTags.map(t => (
                        <span key={t} className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-violet-50 text-violet-600 border border-violet-100 backdrop-blur-sm">
                          <Tag size={10} /> {t}
                        </span>
                      ))}
                    </div>
                  </FadeIn>
                )}

                <FadeIn delay={300}>
                  <div className="flex flex-wrap gap-3 pt-2">
                    {canDownload ? (
                      <>
                        <button
                          onClick={handleDownload}
                          disabled={downloading}
                          className={`group relative inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-base transition-all duration-300 overflow-hidden ${
                            downloading
                              ? 'bg-violet-200 text-violet-500 cursor-not-allowed'
                              : 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-lg shadow-fuchsia-500/30 hover:shadow-xl hover:shadow-fuchsia-500/50 hover:-translate-y-0.5 animate-gradient'
                          }`}
                        >
                          {!downloading && (
                            <div className="absolute inset-0" style={{
                              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)',
                              backgroundSize: '200% 100%',
                              animation: 'shimmer 3s infinite',
                            }} />
                          )}
                          {downloading ? (
                            <>
                              <Loader size={18} className="animate-spin" />
                              Downloading...
                            </>
                          ) : (
                            <>
                              <Download size={18} />
                              {resource.isPremium ? 'Download (Purchased)' : 'Free Download'}
                            </>
                          )}
                        </button>

                        {/* Preview Button */}
                        <button
                          onClick={() => setShowPreview(true)}
                          className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-base bg-white/80 backdrop-blur-sm border-2 border-violet-200 text-violet-700 hover:border-fuchsia-300 hover:bg-fuchsia-50/80 transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                          <Eye size={18} />
                          Preview
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={handleAddToCart}
                        disabled={alreadyInCart}
                        className={`group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-base transition-all duration-300 ${
                          alreadyInCart
                            ? 'bg-violet-100 text-violet-400 cursor-not-allowed border-2 border-violet-200'
                            : 'bg-gradient-to-r from-fuchsia-500 to-pink-600 text-white shadow-lg shadow-pink-500/30 hover:shadow-xl hover:shadow-pink-500/50 hover:-translate-y-0.5 animate-gradient'
                        }`}
                      >
                        <ShoppingCart size={18} />
                        {alreadyInCart ? 'Already in Cart' : `Add to Cart · LKR ${resource.price}`}
                      </button>
                    )}

                    {resource.versions?.length > 0 && (
                      <button
                        onClick={() => setShowVersions(!showVersions)}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-violet-200 text-violet-700 font-semibold text-sm hover:border-fuchsia-300 hover:bg-fuchsia-50/80 transition-all duration-300 shadow-sm hover:shadow-md"
                      >
                        <History size={16} />
                        Versions ({resource.versions.length})
                      </button>
                    )}

                    {resource.type === 'past_paper' && (
                      <button
                        onClick={loadAnalysis}
                        disabled={loadingAnalysis}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/80 backdrop-blur-sm border-2 border-violet-200 text-violet-700 font-semibold text-sm hover:border-pink-300 hover:bg-pink-50/80 transition-all duration-300 shadow-sm hover:shadow-md"
                      >
                        {loadingAnalysis ? (
                          <Loader size={16} className="animate-spin" />
                        ) : (
                          <TrendingUp size={16} />
                        )}
                        Exam Pattern
                      </button>
                    )}
                  </div>
                </FadeIn>
              </div>

              {/* Right: Trust Score & Stats */}
              <FadeIn delay={200}>
                <div className="lg:w-72 shrink-0 space-y-4">
                  <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 p-6 hover:shadow-xl hover:shadow-fuchsia-500/20 transition-all duration-300">
                    <TrustScoreRing score={resource.trustScore || 0} />

                    <div className="grid grid-cols-3 gap-3 mt-5">
                      {[
                        {
                          icon: Download,
                          label: 'Downloads',
                          value: resource.downloads?.toLocaleString() || '0',
                          color: 'text-violet-600',
                          bg: 'bg-violet-50',
                          borderColor: 'border-violet-100',
                        },
                        {
                          icon: Star,
                          label: 'Rating',
                          value: resource.avgRating?.toFixed(1) || '—',
                          color: 'text-fuchsia-600',
                          bg: 'bg-fuchsia-50',
                          borderColor: 'border-fuchsia-100',
                        },
                        {
                          icon: Eye,
                          label: 'Views',
                          value: resource.views?.toLocaleString() || '0',
                          color: 'text-pink-600',
                          bg: 'bg-pink-50',
                          borderColor: 'border-pink-100',
                        },
                      ].map(stat => (
                        <div key={stat.label} className="text-center">
                          <div className={`w-9 h-9 mx-auto rounded-lg ${stat.bg} border ${stat.borderColor} flex items-center justify-center mb-1.5 shadow-sm`}>
                            <stat.icon size={15} className={stat.color} />
                          </div>
                          <div className="text-sm font-display font-extrabold bg-gradient-to-br from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                            {stat.value}
                          </div>
                          <div className="text-[10px] text-violet-500 font-medium">
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {resource.uploader && (
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 p-5 hover:shadow-xl hover:shadow-fuchsia-500/20 transition-all duration-300">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-400 via-fuchsia-500 to-pink-500 flex items-center justify-center text-white font-bold shadow-md text-sm glow-effect">
                          {resource.uploader.name?.[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold text-violet-900 text-sm truncate">
                            {resource.uploader.name}
                          </div>
                          <div className="text-violet-500 text-xs flex items-center gap-1 mt-0.5">
                            <Award size={10} className="text-fuchsia-500" />
                            Contributor
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 overflow-hidden">
                    <button
                      onClick={handleReport}
                      className="flex items-center gap-3 w-full px-5 py-3.5 text-sm text-violet-600 hover:bg-pink-50/80 hover:text-pink-600 transition-colors duration-200 border-b border-violet-50"
                    >
                      <Flag size={15} />
                      <span className="font-medium">Report Resource</span>
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.href);
                        toast.success('Link copied!');
                      }}
                      className="flex items-center gap-3 w-full px-5 py-3.5 text-sm text-violet-600 hover:bg-fuchsia-50/80 hover:text-fuchsia-600 transition-colors duration-200"
                    >
                      <Share2 size={15} />
                      <span className="font-medium">Share Resource</span>
                    </button>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Version History */}
          {showVersions && resource.versions?.length > 0 && (
            <FadeIn>
              <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 overflow-hidden">
                <div className="px-6 py-5 border-b border-violet-50 bg-gradient-to-r from-violet-50/50 via-fuchsia-50/30 to-transparent">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-md shadow-violet-500/20">
                        <History size={16} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-violet-900 text-sm">
                          Version History
                        </h3>
                        <p className="text-violet-500 text-xs">
                          {resource.versions.length} version(s) available
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowVersions(false)}
                      className="w-8 h-8 rounded-lg hover:bg-violet-50 flex items-center justify-center text-violet-400 hover:text-violet-600 transition-colors"
                    >
                      <ChevronUp size={16} />
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  {resource.versions.map((v, idx) => (
                    <FadeIn key={v.version} delay={idx * 60}>
                      <div className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-200 border ${
                        idx === 0
                          ? 'bg-gradient-to-r from-violet-50/80 to-fuchsia-50/80 border-violet-200 shadow-sm'
                          : 'hover:bg-violet-50/50 border-transparent hover:border-violet-100'
                      }`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                          idx === 0
                            ? 'bg-gradient-to-br from-violet-500 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-fuchsia-500/20'
                            : 'bg-violet-100 text-violet-600'
                        }`}>
                          v{v.version}
                        </div>
                        <div className="flex-1">
                          {v.note && (
                            <p className="text-sm text-violet-800 font-medium">{v.note}</p>
                          )}
                          {v.uploadedAt && (
                            <p className="text-xs text-violet-500 mt-0.5 flex items-center gap-1">
                              <Calendar size={10} />
                              {new Date(v.uploadedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        {idx === 0 && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-fuchsia-100 text-fuchsia-700">
                            Latest
                          </span>
                        )}
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </div>
            </FadeIn>
          )}

          {/* Exam Pattern Analysis */}
          {showAnalysis && analysis && (
            <ExamPatternAnalysis
              analysis={analysis}
              onClose={() => setShowAnalysis(false)}
            />
          )}

          {/* Existing Ratings */}
          {resource.ratings?.length > 0 && (
            <FadeIn>
              <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 overflow-hidden">
                <div className="px-6 py-5 border-b border-violet-50 bg-gradient-to-r from-pink-50/50 via-fuchsia-50/30 to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-fuchsia-500 flex items-center justify-center shadow-md shadow-pink-500/20">
                      <MessageSquare size={16} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-violet-900 text-sm">
                        Reviews
                      </h3>
                      <p className="text-violet-500 text-xs">
                        {resource.ratings.length} review(s)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {resource.ratings.slice(0, 5).map((r, idx) => (
                    <FadeIn key={idx} delay={idx * 60}>
                      <div className="flex gap-4 p-4 rounded-xl hover:bg-violet-50/50 transition-colors duration-200 border border-transparent hover:border-violet-100">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 via-fuchsia-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md">
                          {r.user?.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-violet-900">
                              {r.user?.name || 'Anonymous'}
                            </span>
                            <StarRating value={r.rating} interactive={false} size={14} />
                          </div>
                          {r.comment && (
                            <p className="text-sm text-violet-600 leading-relaxed">
                              {r.comment}
                            </p>
                          )}
                          {r.createdAt && (
                            <p className="text-xs text-violet-400 flex items-center gap-1">
                              <Clock size={10} />
                              {new Date(r.createdAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              </div>
            </FadeIn>
          )}

          {/* Rate This Resource */}
          {user && (
            <FadeIn delay={100}>
              <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-violet-100 shadow-lg shadow-violet-500/10 overflow-hidden hover:shadow-xl hover:shadow-fuchsia-500/20 transition-all duration-300">
                <div className="px-6 py-5 border-b border-violet-50 bg-gradient-to-r from-violet-50/50 via-fuchsia-50/30 to-pink-50/20">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-600 to-pink-600 flex items-center justify-center shadow-md shadow-fuchsia-500/20">
                      <Star size={16} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-violet-900 text-sm">
                        Rate This Resource
                      </h3>
                      <p className="text-violet-500 text-xs">
                        Help others by sharing your experience
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div className="flex items-center gap-4">
                    <StarRating value={userRating} onChange={setUserRating} size={32} />
                    {userRating > 0 && (
                      <span className="text-sm font-semibold text-fuchsia-600 bg-fuchsia-50 px-3 py-1 rounded-lg border border-fuchsia-200 shadow-sm">
                        {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][userRating]}
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-violet-800 text-xs font-semibold mb-2">
                      Your Review
                      <span className="text-violet-400 font-normal ml-1">(optional)</span>
                    </label>
                    <textarea
                      className="w-full py-3 px-4 text-sm rounded-xl border-2 border-violet-200 bg-violet-50/30 text-violet-800 placeholder-violet-400 h-28 resize-none focus:border-fuchsia-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-fuchsia-500/10 transition-all duration-200 backdrop-blur-sm"
                      placeholder="Share your thoughts about this resource..."
                      value={ratingComment}
                      onChange={e => setRatingComment(e.target.value)}
                    />
                  </div>

                  <button
                    onClick={handleRate}
                    disabled={!userRating || submittingRating}
                    className={`group inline-flex items-center gap-2.5 px-7 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                      userRating && !submittingRating
                        ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-fuchsia-500/25 hover:shadow-lg hover:shadow-fuchsia-500/40 hover:-translate-y-0.5 animate-gradient'
                        : 'bg-violet-100 text-violet-400 cursor-not-allowed'
                    }`}
                  >
                    {submittingRating ? (
                      <>
                        <Loader size={16} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Submit Rating
                      </>
                    )}
                  </button>
                </div>
              </div>
            </FadeIn>
          )}

          {/* Not Logged In CTA */}
          {!user && (
            <FadeIn delay={100}>
              <div className="relative rounded-2xl overflow-hidden shadow-xl shadow-fuchsia-500/20">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-600 to-pink-700 animate-gradient" />
                <div className="absolute inset-0 opacity-15" style={{
                  backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }} />
                <div className="absolute top-0 right-0 w-72 h-72 bg-fuchsia-400/30 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-400/20 rounded-full blur-3xl" />

                <div className="relative z-10 px-8 py-10 text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur text-white/90 text-sm font-medium shadow-lg">
                    <Sparkles size={14} />
                    Join the Community
                  </div>
                  <h3 className="text-2xl font-display font-extrabold text-white">
                    Login to Rate & Download
                  </h3>
                  <p className="text-violet-100 max-w-md mx-auto text-sm leading-relaxed">
                    Create an account to download resources, leave ratings, and earn contribution points.
                  </p>
                  <div className="flex gap-3 justify-center pt-2">
                    <Link
                      to="/login"
                      className="group inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-white text-fuchsia-700 font-bold shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-white/30 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-xl border-2 border-white/40 text-white font-semibold backdrop-blur hover:bg-white/15 hover:border-white/60 hover:-translate-y-0.5 transition-all duration-300 shadow-lg"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}
        </div>
      </div>
    </>
  );
}

