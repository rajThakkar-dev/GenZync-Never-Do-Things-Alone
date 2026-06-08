const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cron = require('node-cron');
const dotenv = require('dotenv');

// Load env vars
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const errorHandler = require('./middleware/errorHandler');
const setupSocket = require('./socket');
const Post = require('./models/Post');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
  }
});

// Setup socket handlers
setupSocket(io);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files
const uploadsDir = path.join(__dirname, 'uploads');
const fs = require('fs');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/ratings', require('./routes/ratings'));
app.use('/api/users', require('./routes/users'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// Cron job: expire posts where dateTime has passed (runs every 15 minutes)
cron.schedule('*/15 * * * *', async () => {
  try {
    const result = await Post.updateMany(
      { dateTime: { $lt: new Date() }, status: 'open' },
      { status: 'expired' }
    );
    if (result.modifiedCount > 0) {
      console.log(`⏰ Expired ${result.modifiedCount} posts`);
    }
  } catch (error) {
    console.error('Cron job error:', error.message);
  }
});

// Keep-alive self-ping every 14 minutes 30 seconds (870000ms)
// Prevents free-tier hosting from sleeping due to inactivity
const KEEP_ALIVE_INTERVAL = 14.5 * 60 * 1000; // 14m 30s

setInterval(async () => {
  const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
  const pingUrl = `${backendUrl}/api/health`;

  try {
    const protocol = pingUrl.startsWith('https') ? require('https') : require('http');

    const req = protocol.get(pingUrl, (res) => {
      console.log(`🏓 Keep-alive ping sent | Status: ${res.statusCode} | ${new Date().toLocaleTimeString()}`);
    });

    req.on('error', (err) => {
      console.error(`❌ Keep-alive ping failed: ${err.message}`);
    });

    req.end();
  } catch (err) {
    console.error(`❌ Keep-alive ping error: ${err.message}`);
  }
}, KEEP_ALIVE_INTERVAL);

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.DATABASE_URL || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/buddyfinder')
  .then(() => {
    console.log('✅ MongoDB connected');
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 Socket.io ready`);
      console.log(`🌐 Client URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
