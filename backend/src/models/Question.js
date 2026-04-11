const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const answerSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isBestAnswer: { type: Boolean, default: false },
    comments: [commentSchema],
  },
  { timestamps: true }
);

const mcqOptionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    correct: { type: Boolean, default: false },
  },
  { _id: false }
);

const mcqResponseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // for normal MCQ
    selectedOption: {
      type: String,
      trim: true,
      default: null,
    },

    // for multiple choice question
    selectedOptions: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const moderationSchema = new mongoose.Schema(
  {
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    moderationReason: { type: String, trim: true, default: '' },
    moderatedAt: { type: Date },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    imageUrls: [{ type: String }],
    module: { type: String, required: true, trim: true },
    faculty: { type: String, default: '' },
    year: { type: Number },

    questionType: {
      type: String,
      enum: ['essay', 'mcq', 'multiple_choice_question'],
      required: true,
    },

    mcqOptions: {
      type: [mcqOptionSchema],
      default: [],
    },

    mcqResponses: {
      type: [mcqResponseSchema],
      default: [],
    },

    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answers: { type: [answerSchema], default: [] },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    views: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['active', 'reported', 'resolved', 'deleted'],
      default: 'active',
    },
    reports: { type: [reportSchema], default: [] },
    moderation: { type: moderationSchema, default: {} },
    isClosed: { type: Boolean, default: false },
    isUrgent: { type: Boolean, default: false },
    similarQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    moduleTags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
