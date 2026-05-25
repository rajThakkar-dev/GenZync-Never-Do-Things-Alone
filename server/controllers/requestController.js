const JoinRequest = require('../models/JoinRequest');
const Post = require('../models/Post');
const User = require('../models/User');
const sendEmail = require('../utils/email');

// @desc    Send join request
// @route   POST /api/requests/:postId
const sendRequest = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId).populate('creator', 'name email');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Can't join your own post
    if (post.creator._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot join your own post' });
    }

    // Check post status
    if (post.status !== 'open') {
      return res.status(400).json({ message: 'This post is no longer accepting requests' });
    }

    // Check if post is full
    if (post.currentBuddies >= post.maxBuddies) {
      return res.status(400).json({ message: 'This activity is already full' });
    }

    // Check if already requested
    const existingRequest = await JoinRequest.findOne({
      post: post._id,
      sender: req.user._id
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You have already sent a request for this activity' });
    }

    const joinRequest = await JoinRequest.create({
      post: post._id,
      sender: req.user._id
    });

    await joinRequest.populate('sender', 'name profilePhoto');

    // Send email notification to post creator
    await sendEmail({
      to: post.creator.email,
      subject: `New join request for "${post.title}"`,
      text: `${req.user.name} wants to join your activity "${post.title}"!`,
      html: `<h3>New Buddy Request!</h3><p><strong>${req.user.name}</strong> wants to join your activity "<strong>${post.title}</strong>".</p><p>Log in to GenZync to accept or decline.</p>`
    });

    res.status(201).json({ success: true, request: joinRequest });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already sent a request for this activity' });
    }
    next(error);
  }
};

// @desc    Accept or decline a request
// @route   PUT /api/requests/:requestId
const handleRequest = async (req, res, next) => {
  try {
    const { status } = req.body; // 'accepted' or 'declined'

    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or declined' });
    }

    const joinRequest = await JoinRequest.findById(req.params.requestId)
      .populate('sender', 'name email profilePhoto');

    if (!joinRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const post = await Post.findById(joinRequest.post);

    // Only post creator can handle requests
    if (post.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to handle this request' });
    }

    // Check if post is full (only for accepting)
    if (status === 'accepted' && post.currentBuddies >= post.maxBuddies) {
      return res.status(400).json({ message: 'Activity is already full' });
    }

    joinRequest.status = status;
    await joinRequest.save();

    // If accepted, increment buddy count
    if (status === 'accepted') {
      post.currentBuddies += 1;

      // Close post if full
      if (post.currentBuddies >= post.maxBuddies) {
        post.status = 'closed';
      }

      await post.save();

      // Notify the sender
      await sendEmail({
        to: joinRequest.sender.email,
        subject: `Your request to join "${post.title}" was accepted!`,
        text: `Great news! Your request to join "${post.title}" has been accepted. You can now chat with the organizer!`,
        html: `<h3>🎉 Request Accepted!</h3><p>Your request to join "<strong>${post.title}</strong>" has been accepted!</p><p>You can now chat with the organizer on GenZync.</p>`
      });
    }

    res.status(200).json({ success: true, request: joinRequest });
  } catch (error) {
    next(error);
  }
};

// @desc    Get incoming requests for my posts
// @route   GET /api/requests/incoming
const getIncomingRequests = async (req, res, next) => {
  try {
    // Find all posts by current user
    const myPosts = await Post.find({ creator: req.user._id }).select('_id');
    const postIds = myPosts.map(p => p._id);

    const requests = await JoinRequest.find({ post: { $in: postIds } })
      .populate('sender', 'name profilePhoto rating city bio')
      .populate('post', 'title dateTime location category')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my sent requests
// @route   GET /api/requests/outgoing
const getOutgoingRequests = async (req, res, next) => {
  try {
    const requests = await JoinRequest.find({ sender: req.user._id })
      .populate('post', 'title dateTime location category creator status')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel/Delete sent request
// @route   DELETE /api/requests/:postId
const cancelRequest = async (req, res, next) => {
  try {
    const joinRequest = await JoinRequest.findOne({
      post: req.params.postId,
      sender: req.user._id
    });

    if (!joinRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (joinRequest.status === 'accepted') {
      return res.status(400).json({ message: 'Cannot cancel an accepted request. Please contact the organizer.' });
    }

    await joinRequest.deleteOne();

    res.status(200).json({ success: true, message: 'Request cancelled' });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendRequest, handleRequest, getIncomingRequests, getOutgoingRequests, cancelRequest };
