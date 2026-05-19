const express = require('express');
const router = express.Router();
const { createPost, getPosts, getPost, updatePost, deletePost, getMyPosts } = require('../controllers/postController');
const { protect } = require('../middleware/auth');

// Public-ish route but with optional auth for userRequestStatus
router.get('/', getPosts);
router.get('/my', protect, getMyPosts);
router.get('/:id', (req, res, next) => {
  // Optional auth - try to extract user but don't fail if no token
  const { protect: authProtect } = require('../middleware/auth');
  const cookieParser = require('cookie-parser');
  const jwt = require('jsonwebtoken');
  const User = require('../models/User');

  if (req.cookies && req.cookies.token) {
    try {
      const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
      User.findById(decoded.id).select('-password').then(user => {
        req.user = user;
        next();
      }).catch(() => next());
    } catch {
      next();
    }
  } else {
    next();
  }
}, getPost);

router.post('/', protect, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
