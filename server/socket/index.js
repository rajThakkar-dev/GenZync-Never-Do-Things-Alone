const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

const setupSocket = (io) => {
  // Middleware: authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.cookie?.split('token=')[1]?.split(';')[0];

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  // Track online users
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.user.name} (${socket.user._id})`);

    // Add to online users
    onlineUsers.set(socket.user._id.toString(), socket.id);

    // Broadcast online status
    io.emit('online-users', Array.from(onlineUsers.keys()));

    // Join a chat room
    socket.on('join-chat', (otherUserId) => {
      const chatId = Message.getChatId(socket.user._id.toString(), otherUserId);
      socket.join(chatId);
      console.log(`💬 ${socket.user.name} joined chat: ${chatId}`);
    });

    // Leave a chat room
    socket.on('leave-chat', (otherUserId) => {
      const chatId = Message.getChatId(socket.user._id.toString(), otherUserId);
      socket.leave(chatId);
    });

    // Send a message
    socket.on('send-message', async (data) => {
      try {
        const { receiverId, text } = data;
        const senderId = socket.user._id.toString();
        const chatId = Message.getChatId(senderId, receiverId);

        const message = await Message.create({
          chatId,
          sender: senderId,
          receiver: receiverId,
          text: text.trim()
        });

        await message.populate('sender', 'name profilePhoto');
        await message.populate('receiver', 'name profilePhoto');

        // Emit to the chat room
        io.to(chatId).emit('new-message', message);

        // Also emit to receiver's personal notification channel
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('message-notification', {
            from: socket.user,
            text: text.trim(),
            chatId
          });
        }
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      const chatId = Message.getChatId(socket.user._id.toString(), data.receiverId);
      socket.to(chatId).emit('user-typing', {
        userId: socket.user._id,
        name: socket.user.name
      });
    });

    socket.on('stop-typing', (data) => {
      const chatId = Message.getChatId(socket.user._id.toString(), data.receiverId);
      socket.to(chatId).emit('user-stop-typing', {
        userId: socket.user._id
      });
    });

    // Notification for join requests
    socket.on('join-request-sent', (data) => {
      const creatorSocketId = onlineUsers.get(data.creatorId);
      if (creatorSocketId) {
        io.to(creatorSocketId).emit('new-join-request', {
          postTitle: data.postTitle,
          senderName: socket.user.name
        });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.user.name}`);
      onlineUsers.delete(socket.user._id.toString());
      io.emit('online-users', Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = setupSocket;
