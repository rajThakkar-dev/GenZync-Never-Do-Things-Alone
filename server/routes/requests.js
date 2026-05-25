const express = require('express');
const router = express.Router();
const { sendRequest, handleRequest, getIncomingRequests, getOutgoingRequests, cancelRequest } = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

router.use(protect); // All request routes require auth

router.post('/:postId', sendRequest);
router.delete('/:postId', cancelRequest);
router.put('/:requestId', handleRequest);
router.get('/incoming', getIncomingRequests);
router.get('/outgoing', getOutgoingRequests);

module.exports = router;
