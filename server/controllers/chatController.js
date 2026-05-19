const Message = require('../models/Message');
const JoinRequest = require('../models/JoinRequest');
const User = require('../models/User');

// @desc    Get chat history with a user
// @route   GET /api/chat/:userId
const getChatHistory = async (req, res, next) => {
  try {
    const chatId = Message.getChatId(req.user._id.toString(), req.params.userId);

    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find({ chatId })
      .populate('sender', 'name profilePhoto')
      .populate('receiver', 'name profilePhoto')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Message.countDocuments({ chatId });

    res.status(200).json({
      success: true,
      messages,
      pagination: { page: parseInt(page), limit: parseInt(limit), total }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message (REST fallback)
// @route   POST /api/chat/:userId
const sendMessage = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    const receiverId = req.params.userId;
    const senderId = req.user._id.toString();

    // Verify the users have an accepted connection
    const hasConnection = await JoinRequest.findOne({
      $or: [
        { sender: senderId, status: 'accepted' },
        { sender: receiverId, status: 'accepted' }
      ]
    }).populate('post');

    // Check if either user is creator of a post the other joined
    if (!hasConnection) {
      return res.status(403).json({ message: 'You can only chat with accepted buddies' });
    }

    const chatId = Message.getChatId(senderId, receiverId);

    const message = await Message.create({
      chatId,
      sender: senderId,
      receiver: receiverId,
      text: text.trim()
    });

    await message.populate('sender', 'name profilePhoto');
    await message.populate('receiver', 'name profilePhoto');

    res.status(201).json({ success: true, message });
  } catch (error) {
    next(error);
  }
};

// @desc    Get list of active chats
// @route   GET /api/chat
const getMyChats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Find all unique users I've chatted with via messages
    const sentMessages = await Message.distinct('receiver', { sender: userId });
    const receivedMessages = await Message.distinct('sender', { receiver: userId });

    const chatUserIds = [...new Set([...sentMessages, ...receivedMessages].map(id => id.toString()))];

    // Also find users connected via accepted requests (even if no messages yet)
    // Posts I created where someone was accepted
    const myPostRequests = await JoinRequest.find({ status: 'accepted' })
      .populate({ path: 'post', match: { creator: userId }, select: '_id creator' });

    const acceptedOnMyPosts = myPostRequests
      .filter(r => r.post)
      .map(r => r.sender.toString());

    // Posts I was accepted to
    const myAccepted = await JoinRequest.find({ sender: userId, status: 'accepted' })
      .populate('post', 'creator');

    const postCreators = myAccepted
      .filter(r => r.post)
      .map(r => r.post.creator.toString());

    const allChatUserIds = [...new Set([...chatUserIds, ...acceptedOnMyPosts, ...postCreators])];

    // Get user details and last message for each chat
    const chats = await Promise.all(
      allChatUserIds.map(async (otherUserId) => {
        const user = await User.findById(otherUserId).select('name profilePhoto city');
        const chatId = Message.getChatId(userId.toString(), otherUserId);
        const lastMessage = await Message.findOne({ chatId }).sort({ createdAt: -1 });
        const unreadCount = await Message.countDocuments({
          chatId,
          receiver: userId,
          sender: otherUserId
        });

        return {
          user,
          lastMessage,
          unreadCount,
          chatId
        };
      })
    );

    // Sort by last message time
    chats.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt || 0;
      const bTime = b.lastMessage?.createdAt || 0;
      return new Date(bTime) - new Date(aTime);
    });

    res.status(200).json({ success: true, chats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getChatHistory, sendMessage, getMyChats };
