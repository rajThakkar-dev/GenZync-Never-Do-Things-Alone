const express = require('express');
const router = express.Router();
const { createRating, getUserRatings } = require('../controllers/ratingController');
const { protect } = require('../middleware/auth');

router.post('/:userId', protect, createRating);
router.get('/:userId', getUserRatings);

module.exports = router;
