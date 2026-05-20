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

    // Verify BOTH users participated in this activity.
    // Participation means: user is the post creator OR has an accepted JoinRequest.
    const isFromCreator = post.creator.toString() === fromUserId.toString();
    const isToCreator   = post.creator.toString() === toUserId.toString();

    const fromJoined = isFromCreator
      ? true
      : await JoinRequest.findOne({ post: postId, sender: fromUserId, status: 'accepted' });

    const toJoined = isToCreator
      ? true
      : await JoinRequest.findOne({ post: postId, sender: toUserId, status: 'accepted' });

    if (!fromJoined || !toJoined) {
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

// @desc    Get past shared activities between current user and target user
// @route   GET /api/ratings/shared-activities/:userId
const getSharedActivities = async (req, res, next) => {
  try {
    const meId     = req.user._id;
    const otherId  = req.params.userId;
    const now      = new Date();

    // Posts created by ME where the other user joined (accepted)
    const myPosts = await Post.find({ creator: meId, dateTime: { $lt: now } }).lean();
    const myPostIds = myPosts.map(p => p._id);

    const otherJoinedMyPosts = await JoinRequest.find({
      post: { $in: myPostIds },
      sender: otherId,
      status: 'accepted'
    }).lean();
    const otherJoinedMyPostIds = new Set(otherJoinedMyPosts.map(r => r.post.toString()));

    // Posts created by OTHER where I joined (accepted)
    const otherPosts = await Post.find({ creator: otherId, dateTime: { $lt: now } }).lean();
    const otherPostIds = otherPosts.map(p => p._id);

    const iJoinedOtherPosts = await JoinRequest.find({
      post: { $in: otherPostIds },
      sender: meId,
      status: 'accepted'
    }).lean();
    const iJoinedOtherPostIds = new Set(iJoinedOtherPosts.map(r => r.post.toString()));

    // Posts created by a 3rd party where BOTH me and other have accepted requests
    // (both are joiners of the same event)
    const allMyJoined = await JoinRequest.find({ sender: meId, status: 'accepted' }).lean();
    const allMyJoinedPostIds = allMyJoined.map(r => r.post.toString());

    const allOtherJoined = await JoinRequest.find({ sender: otherId, status: 'accepted' }).lean();
    const allOtherJoinedPostIdSet = new Set(allOtherJoined.map(r => r.post.toString()));

    const bothJoinedIds = allMyJoinedPostIds.filter(id => allOtherJoinedPostIdSet.has(id));
    const bothJoinedPosts = bothJoinedIds.length > 0
      ? await Post.find({ _id: { $in: bothJoinedIds }, dateTime: { $lt: now } })
          .select('title dateTime location category').lean()
      : [];

    // Merge all shared posts (deduped)
    const seen = new Set();
    const shared = [];

    const addPost = (post) => {
      const idStr = post._id.toString();
      if (!seen.has(idStr)) {
        seen.add(idStr);
        shared.push(post);
      }
    };

    // Posts where other joined my activity
    myPosts.filter(p => otherJoinedMyPostIds.has(p._id.toString())).forEach(addPost);
    // Posts where I joined other's activity
    otherPosts.filter(p => iJoinedOtherPostIds.has(p._id.toString())).forEach(addPost);
    // Posts where both joined a 3rd-party activity
    bothJoinedPosts.forEach(addPost);

    // Sort by most recent activity first
    shared.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));

    res.status(200).json({ success: true, activities: shared });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRating, getUserRatings, getSharedActivities };
