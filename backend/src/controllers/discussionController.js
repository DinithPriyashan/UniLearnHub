const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs/promises');
const Discussion = require('../models/Discussion');
const User = require('../models/User');
const { createNotification } = require('./notificationController');

const canAccessDiscussions = (user) => ['student', 'admin'].includes(user?.role);
const TITLE_MAX_LENGTH = 120;
const MESSAGE_MAX_LENGTH = 1000;

const fileUrlFromUpload = (file) => (file ? `/uploads/discussions/${file.filename}` : '');
const discussionUploadRoot = path.resolve(__dirname, '../../uploads/discussions');

const deleteDiscussionUpload = async (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads/discussions/')) return;

  const relativePath = fileUrl.replace(/^\/uploads\/discussions\//, '');
  const absolutePath = path.resolve(discussionUploadRoot, relativePath);

  if (!absolutePath.startsWith(`${discussionUploadRoot}${path.sep}`)) return;

  try {
    await fs.unlink(absolutePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn('Failed to delete discussion upload:', err.message);
    }
  }
};

const ensureContentOrAttachment = (content, imageUrl, audioUrl, fieldName) => {
  const cleanContent = String(content || '').trim();
  if (!cleanContent && !imageUrl && !audioUrl) {
    return `${fieldName} must include text, an image, or a voice note`;
  }
  return null;
};

exports.getDiscussions = async (req, res) => {
  try {
    if (!canAccessDiscussions(req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Only logged-in students and admins can access discussions',
      });
    }

    const discussions = await Discussion.find()
      .populate('author', 'name role faculty year points')
      .populate('replies.author', 'name role faculty year points')
      .sort({ updatedAt: -1, createdAt: -1 });

    res.json({ success: true, discussions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load discussions' });
  }
};

exports.createDiscussion = async (req, res) => {
  try {
    if (!canAccessDiscussions(req.user)) {
      return res.status(403).json({ success: false, message: 'Only logged-in students and admins can access discussions' });
    }

    if (req.user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can start a new discussion' });
    }

    const { title = '', content = '' } = req.body;
    const imageUrl = fileUrlFromUpload(req.files?.image?.[0]);
    const audioUrl = fileUrlFromUpload(req.files?.audio?.[0]);
    const cleanTitle = String(title || '').trim();
    const cleanContent = String(content || '').trim();

    if (!cleanTitle) {
      return res.status(400).json({ success: false, message: 'Title cannot be empty' });
    }

    if (cleanTitle.length > TITLE_MAX_LENGTH) {
      return res.status(400).json({ success: false, message: `Title must be ${TITLE_MAX_LENGTH} characters or less` });
    }

    if (!cleanContent) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty' });
    }

    if (cleanContent.length > MESSAGE_MAX_LENGTH) {
      return res.status(400).json({ success: false, message: `Message must be ${MESSAGE_MAX_LENGTH} characters or less` });
    }

    if (!imageUrl) {
      return res.status(400).json({ success: false, message: 'Photo is required to post a discussion' });
    }

    const discussion = await Discussion.create({
      title: cleanTitle,
      content: cleanContent,
      imageUrl,
      audioUrl,
      author: req.user._id,
    });

    const populatedDiscussion = await Discussion.findById(discussion._id)
      .populate('author', 'name role faculty year points')
      .populate('replies.author', 'name role faculty year points');

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 5 } });
    
    await createNotification({
      userId: req.user._id,
      title: 'Points Earned',
      message: 'You earned 5 points for starting a discussion.',
      type: 'points',
      link: `/discussions`,
    });

    res.status(201).json({
      success: true,
      message: 'Discussion created successfully',
      discussion: populatedDiscussion,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create discussion' });
  }
};

exports.replyToDiscussion = async (req, res) => {
  try {
    if (!canAccessDiscussions(req.user)) {
      return res.status(403).json({ success: false, message: 'Only logged-in students and admins can reply here' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid discussion ID' });
    }

    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    const { content = '' } = req.body;
    const imageUrl = fileUrlFromUpload(req.files?.image?.[0]);
    const audioUrl = fileUrlFromUpload(req.files?.audio?.[0]);
    const cleanContent = String(content || '').trim();

    if (cleanContent.length > MESSAGE_MAX_LENGTH) {
      return res.status(400).json({ success: false, message: `Reply message must be ${MESSAGE_MAX_LENGTH} characters or less` });
    }

    const contentError = ensureContentOrAttachment(cleanContent, imageUrl, audioUrl, 'Reply');
    if (contentError) {
      return res.status(400).json({ success: false, message: contentError });
    }

    discussion.replies.push({
      content: cleanContent,
      imageUrl,
      audioUrl,
      author: req.user._id,
    });

    await discussion.save();

    const updatedDiscussion = await Discussion.findById(req.params.id)
      .populate('author', 'name role faculty year points')
      .populate('replies.author', 'name role faculty year points');

    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 2 } });
    
    await createNotification({
      userId: req.user._id,
      title: 'Points Earned',
      message: 'You earned 2 points for contributing to a discussion.',
      type: 'points',
      link: `/discussions`,
    });
    
    // Notify discussion author if it's someone else replying
    if (discussion.author.toString() !== req.user._id.toString()) {
       await createNotification({
         userId: discussion.author,
         title: 'New Discussion Reply',
         message: `${req.user.name || 'A user'} commented on your discussion.`,
         type: 'answer',
         link: `/discussions`,
       });
    }

    res.json({
      success: true,
      message: 'Reply added successfully',
      discussion: updatedDiscussion,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to add reply' });
  }
};

exports.deleteDiscussion = async (req, res) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid discussion ID' });
    }

    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) {
      return res.status(404).json({ success: false, message: 'Discussion not found' });
    }

    const uploads = [
      discussion.imageUrl,
      discussion.audioUrl,
      ...(discussion.replies || []).flatMap((reply) => [reply.imageUrl, reply.audioUrl]),
    ].filter(Boolean);

    await Discussion.findByIdAndDelete(req.params.id);
    await Promise.all(uploads.map(deleteDiscussionUpload));

    res.json({ success: true, message: 'Discussion deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete discussion' });
  }
};
