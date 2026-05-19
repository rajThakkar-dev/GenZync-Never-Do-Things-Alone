const express = require('express');
const router = express.Router();
const { getChatHistory, sendMessage, getMyChats } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', getMyChats);
router.get('/:userId', getChatHistory);
router.post('/:userId', sendMessage);

module.exports = router;
