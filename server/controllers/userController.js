const User = require('../models/User');
const Post = require('../models/Post');
const JoinRequest = require('../models/JoinRequest');

// @desc    Get user profile
// @route   GET /api/users/:id
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get posts created by this user
    const postsCreated = await Post.find({ creator: user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    // Get activities joined (accepted requests)
    const joinedRequests = await JoinRequest.find({ sender: user._id, status: 'accepted' })
      .populate('post', 'title dateTime location category status')
      .sort({ createdAt: -1 })
      .limit(10);

    const activitiesJoined = joinedRequests.map(r => r.post).filter(Boolean);

    // Buddy count = unique users interacted with
    const createdPostIds = postsCreated.map(p => p._id);
    const buddiesFromMyPosts = await JoinRequest.distinct('sender', {
      post: { $in: createdPostIds },
      status: 'accepted'
    });
    const buddiesFromJoined = joinedRequests.map(r => r.post?.creator).filter(Boolean);
    const uniqueBuddies = new Set([
      ...buddiesFromMyPosts.map(String),
      ...buddiesFromJoined.map(String)
    ]);

    res.status(200).json({
      success: true,
      user,
      postsCreated,
      activitiesJoined,
      buddyCount: uniqueBuddies.size
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update my profile
// @route   PUT /api/users/me
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio, interests, city } = req.body;

    const updateFields = {};
    if (name) updateFields.name = name;
    if (bio !== undefined) updateFields.bio = bio;
    if (interests) updateFields.interests = Array.isArray(interests) ? interests : interests.split(',').map(i => i.trim());
    if (city) updateFields.city = city;

    const user = await User.findByIdAndUpdate(req.user._id, updateFields, {
      new: true,
      runValidators: true
    }).select('-password');

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload profile photo
// @route   POST /api/users/me/photo
const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image file' });
    }

    const photoUrl = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePhoto: photoUrl },
      { new: true }
    ).select('-password');

    res.status(200).json({ success: true, user, photoUrl });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUser, updateProfile, uploadPhoto };
