const Post = require('../models/Post');
const JoinRequest = require('../models/JoinRequest');

// @desc    Create a post
// @route   POST /api/posts
const createPost = async (req, res, next) => {
  try {
    req.body.creator = req.user._id;
    const post = await Post.create(req.body);
    await post.populate('creator', 'name profilePhoto rating');
    res.status(201).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts (feed with filters)
// @route   GET /api/posts
const getPosts = async (req, res, next) => {
  try {
    const { city, category, sort, page = 1, limit = 12, search } = req.query;

    const query = { status: 'open', dateTime: { $gte: new Date() } };

    if (city) query['location.city'] = new RegExp(city, 'i');
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    let sortOption = { createdAt: -1 }; // default: newest
    if (sort === 'soonest') sortOption = { dateTime: 1 };
    if (sort === 'popular') sortOption = { currentBuddies: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Post.countDocuments(query);

    const posts = await Post.find(query)
      .populate('creator', 'name profilePhoto rating city')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('creator', 'name profilePhoto rating bio city interests');

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Get accepted buddies for this post
    const acceptedRequests = await JoinRequest.find({ 
      post: post._id, 
      status: 'accepted' 
    }).populate('sender', 'name profilePhoto rating');

    // Check if current user has a pending/accepted request
    let userRequestStatus = null;
    if (req.user) {
      const userRequest = await JoinRequest.findOne({
        post: post._id,
        sender: req.user._id
      });
      if (userRequest) {
        userRequestStatus = userRequest.status;
      }
    }

    res.status(200).json({
      success: true,
      post,
      buddies: acceptedRequests.map(r => r.sender),
      userRequestStatus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
const updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    // Don't allow changing creator
    delete req.body.creator;
    delete req.body.currentBuddies;

    post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('creator', 'name profilePhoto rating');

    res.status(200).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Delete related join requests
    await JoinRequest.deleteMany({ post: post._id });
    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Post deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my posts
// @route   GET /api/posts/my
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ creator: req.user._id })
      .populate('creator', 'name profilePhoto rating')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, posts });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, getPosts, getPost, updatePost, deletePost, getMyPosts };
