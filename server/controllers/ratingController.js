const Rating = require('../models/Rating');
const User = require('../models/User');
const Post = require('../models/Post');
const JoinRequest = require('../models/JoinRequest');

// @desc    Create a rating
// @route   POST /api/ratings/:userId
const createRating = async (req, res, next) => {
  try {
    const { stars, review, postId } = req.body;
    const toUserId = req.params.userId;
    const fromUserId = req.user._id;

    // Can't rate yourself
    if (toUserId === fromUserId.toString()) {
      return res.status(400).json({ message: 'You cannot rate yourself' });
    }

    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5 stars' });
    }

    if (!postId) {
      return res.status(400).json({ message: 'Post ID is required' });
    }

    // Verify the post exists and activity date has passed
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (new Date(post.dateTime) > new Date()) {
      return res.status(400).json({ message: 'You can only rate after the activity date has passed' });
    }

    // Verify both users were involved in this activity
    const isCreator = post.creator.toString() === fromUserId.toString() || post.creator.toString() === toUserId;
    const senderRequest = await JoinRequest.findOne({
      post: postId,
      sender: { $in: [fromUserId, toUserId] },
      status: 'accepted'
    });

    if (!isCreator && !senderRequest) {
      return res.status(400).json({ message: 'Both users must have participated in this activity' });
    }

    // Check for existing rating
    const existingRating = await Rating.findOne({ from: fromUserId, to: toUserId, post: postId });
    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this user for this activity' });
    }

    const rating = await Rating.create({
      from: fromUserId,
      to: toUserId,
      post: postId,
      stars,
      review: review || ''
    });

    // Update user's average rating
    const targetUser = await User.findById(toUserId);
    targetUser.totalRatingScore += stars;
    targetUser.ratingCount += 1;
    targetUser.rating = parseFloat((targetUser.totalRatingScore / targetUser.ratingCount).toFixed(1));
    await targetUser.save();

    await rating.populate('from', 'name profilePhoto');
    await rating.populate('post', 'title');

    res.status(201).json({ success: true, rating });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already rated this user for this activity' });
    }
    next(error);
  }
};

// @desc    Get ratings for a user
// @route   GET /api/ratings/:userId
const getUserRatings = async (req, res, next) => {
  try {
    const ratings = await Rating.find({ to: req.params.userId })
      .populate('from', 'name profilePhoto')
      .populate('post', 'title')
      .sort({ createdAt: -1 });

    const avgRating = ratings.length > 0
      ? parseFloat((ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length).toFixed(1))
      : 0;

    res.status(200).json({
      success: true,
      ratings,
      averageRating: avgRating,
      totalRatings: ratings.length
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRating, getUserRatings };
