const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  from: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  stars: {
    type: Number,
    required: [true, 'Please provide a star rating'],
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: [500, 'Review cannot exceed 500 characters'],
    default: ''
  }
}, {
  timestamps: true
});

// One rating per user per post
ratingSchema.index({ from: 1, to: 1, post: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
