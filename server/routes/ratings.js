const express = require('express');
const router = express.Router();
const { createRating, getUserRatings, getSharedActivities } = require('../controllers/ratingController');
const { protect } = require('../middleware/auth');

// Must come before /:userId to avoid route collision
router.get('/shared-activities/:userId', protect, getSharedActivities);

router.post('/:userId', protect, createRating);
router.get('/:userId', getUserRatings);

module.exports = router;
