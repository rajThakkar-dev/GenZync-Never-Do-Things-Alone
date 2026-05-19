const express = require('express');
const router = express.Router();
const { getUser, updateProfile, uploadPhoto } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../utils/upload');

router.get('/:id', getUser);
router.put('/me', protect, updateProfile);
router.post('/me/photo', protect, upload.single('photo'), uploadPhoto);

module.exports = router;
