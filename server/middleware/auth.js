const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT from httpOnly cookie
const protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Set token as httpOnly cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const cookieExpire = parseInt(process.env.COOKIE_EXPIRE) || 7;

  const options = {
    expires: new Date(Date.now() + cookieExpire * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  };

  const userData = {
    _id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio,
    interests: user.interests,
    city: user.city,
    profilePhoto: user.profilePhoto,
    rating: user.rating,
    ratingCount: user.ratingCount
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    user: userData
  });
};

module.exports = { protect, generateToken, sendTokenResponse };
