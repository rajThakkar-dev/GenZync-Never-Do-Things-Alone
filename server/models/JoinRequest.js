const mongoose = require('mongoose');

const joinRequestSchema = new mongoose.Schema({
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Prevent duplicate requests: one request per user per post
joinRequestSchema.index({ post: 1, sender: 1 }, { unique: true });

module.exports = mongoose.model('JoinRequest', joinRequestSchema);
