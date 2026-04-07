const mongoose = require('mongoose');

const discussionReplySchema = new mongoose.Schema(
  {
    content: { type: String, trim: true, default: '', maxlength: 1000 },
    imageUrl: { type: String, default: '' },
    audioUrl: { type: String, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const discussionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    content: { type: String, trim: true, default: '', maxlength: 1000 },
    imageUrl: { type: String, default: '' },
    audioUrl: { type: String, default: '' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    replies: { type: [discussionReplySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Discussion', discussionSchema);
