const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['coffee', 'study', 'sports', 'art', 'gaming', 'hiking', 'movies', 'food', 'travel', 'music', 'fitness', 'networking', 'volunteer', 'other']
  },
  dateTime: {
    type: Date,
    required: [true, 'Please add date and time for the activity']
  },
  location: {
    city: {
      type: String,
      required: [true, 'Please add a city']
    },
    area: {
      type: String,
      default: ''
    },
    address: {
      type: String,
      default: ''
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null }
    }
  },
  maxBuddies: {
    type: Number,
    required: [true, 'Please specify max buddies'],
    min: [1, 'Must allow at least 1 buddy'],
    max: [20, 'Cannot have more than 20 buddies']
  },
  currentBuddies: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['open', 'closed', 'expired'],
    default: 'open'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual to check if post is full
postSchema.virtual('isFull').get(function() {
  return this.currentBuddies >= this.maxBuddies;
});

// Index for efficient querying
postSchema.index({ 'location.city': 1, status: 1 });
postSchema.index({ dateTime: 1 });
postSchema.index({ category: 1 });
postSchema.index({ creator: 1 });

module.exports = mongoose.model('Post', postSchema);
