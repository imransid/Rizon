const { createServer } = require('http');
const { Server } = require('socket.io');

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || '*', // In production, specify our mobile app's origin
    methods: ['GET', 'POST'],
  },
});

const PORT = 3000;

// In-memory storage for users
const users = {};

// Store socket connections by userId for targeted notifications
const userSockets = new Map();

// HTTP endpoints
httpServer.on('request', (req, res) => {
  // Skip socket.io requests - let Socket.IO handle them
  if (req.url && req.url.startsWith('/socket.io/')) {
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  // Enable CORS headers
  const corsOrigin = process.env.CORS_ORIGIN || '*';
  const corsHeaders = {
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (req.method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end();
    return;
  }

  // GET /users/:userId - Get user data
  if (req.method === 'GET' && path.startsWith('/users/')) {
    const userId = path.split('/users/')[1];
    
    if (!users[userId]) {
      // Create new user if doesn't exist
      users[userId] = {
        id: userId,
        email: `${userId}@example.com`,
        isOnboarded: false,
        onboardingCompletedAt: null,
      };
    }

    res.writeHead(200, corsHeaders);
    res.end(JSON.stringify(users[userId]));
    return;
  }

  // POST /feedback - Submit feedback (HTTP fallback)
  if (req.method === 'POST' && path === '/feedback') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { message, userId } = JSON.parse(body);
        
        // Store feedback (in production, save to database)
        const feedbackId = `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        console.log(`📝 Feedback received via HTTP: ${feedbackId} from user ${userId}`);
        
        res.writeHead(200, corsHeaders);
        res.end(JSON.stringify({
          success: true,
          message: 'Feedback received',
          feedbackId: feedbackId,
        }));
      } catch (error) {
        res.writeHead(400, corsHeaders);
        res.end(JSON.stringify({ success: false, message: 'Invalid request' }));
      }
    });
    return;
  }

  // POST /users/:userId/onboard - Simulate onboarding completion
  if (req.method === 'POST' && path.includes('/onboard')) {
    const userId = path.split('/users/')[1]?.split('/onboard')[0];
    
    if (!users[userId]) {
      users[userId] = {
        id: userId,
        email: `${userId}@example.com`,
        isOnboarded: false,
        onboardingCompletedAt: null,
      };
    }

    users[userId].isOnboarded = true;
    users[userId].onboardingCompletedAt = new Date().toISOString();

    // Emit notification event to connected socket for this user
    const userSocket = userSockets.get(userId);
    if (userSocket && userSocket.connected) {
      userSocket.emit('user:onboarded:notification', {
        success: true,
        message: 'Onboarding completed',
        user: users[userId],
        timestamp: new Date().toISOString(),
      });
      console.log(`📬 Notification sent to user ${userId} via socket`);
    }

    res.writeHead(200, corsHeaders);
    res.end(JSON.stringify({
      success: true,
      user: users[userId],
    }));
    return;
  }

  // GET /health - Health check
  if (req.method === 'GET' && path === '/health') {
    res.writeHead(200, corsHeaders);
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  // 404 for other routes
  res.writeHead(404, corsHeaders);
  res.end(JSON.stringify({ error: 'Not found' }));
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  // Listen for user registration (to map userId to socket)
  socket.on('user:register', (data) => {
    const { userId } = data;
    if (userId) {
      userSockets.set(userId, socket);
      console.log(`📝 User ${userId} registered to socket ${socket.id}`);
    }
  });

  // Listen for onboarding completion event
  socket.on('user:onboarded', async (data) => {
    console.log(`🎉 User onboarded event received:`, data);
    
    const { userId, timestamp } = data;
    
    // Update user in storage
    if (!users[userId]) {
      users[userId] = {
        id: userId,
        email: `${userId}@example.com`,
        isOnboarded: false,
        onboardingCompletedAt: null,
      };
    }

    users[userId].isOnboarded = true;
    users[userId].onboardingCompletedAt = timestamp || new Date().toISOString();

    // Register socket for this user if not already registered
    if (!userSockets.has(userId)) {
      userSockets.set(userId, socket);
    }

    // Emit reply back to client
    socket.emit('user:onboarded:reply', {
      success: true,
      message: 'Onboarding completed successfully',
      user: users[userId],
      timestamp: new Date().toISOString(),
    });

    // Also emit notification event (simulating backend notification)
    socket.emit('user:onboarded:notification', {
      success: true,
      message: 'Onboarding completed',
      user: users[userId],
      timestamp: new Date().toISOString(),
    });

    console.log(`✅ Onboarding reply and notification sent to ${socket.id}`);
  });

  // Listen for feedback submission - use 'on' to keep listener active
  socket.on('feedback:send', (data, callback) => {
    console.log(`\n📝 ===== FEEDBACK RECEIVED =====`);
    console.log(`Socket ID: ${socket.id}`);
    console.log(`Socket connected: ${socket.connected}`);
    console.log(`Data received:`, JSON.stringify(data, null, 2));
    console.log(`===============================\n`);
    
    try {
      const { message, userId, timestamp } = data;
      
      // Validate data
      if (!message || !userId) {
        console.error('❌ Missing required fields:', { message: !!message, userId: !!userId });
        const errorResponse = {
          success: false,
          message: 'Missing required fields: message and userId',
        };
        socket.emit('feedback:error', errorResponse);
        if (callback) callback({ received: true, error: errorResponse });
        return;
      }

      // Store feedback (in production, save to database)
      const feedbackId = `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      console.log(`✅ Feedback stored: ${feedbackId} from user ${userId}`);
      
      // Prepare success reply
      const replyData = {
        success: true,
        message: 'Feedback received successfully',
        feedbackId: feedbackId,
        timestamp: timestamp || new Date().toISOString(),
      };
      
      // Send acknowledgment callback if provided
      if (callback) {
        callback({ received: true, processing: true });
      }
      
      // Emit success reply immediately
      console.log(`\n📤 ===== SENDING FEEDBACK REPLY =====`);
      console.log(`To Socket ID: ${socket.id}`);
      console.log(`Socket connected: ${socket.connected}`);
      console.log(`Reply data:`, JSON.stringify(replyData, null, 2));
      
      // Emit directly to the socket - try multiple methods
      try {
        socket.emit('feedback:reply', replyData);
        console.log(`✅ Method 1: socket.emit('feedback:reply') - SUCCESS`);
        
        // Also try with volatile in case connection is unstable
        socket.volatile.emit('feedback:reply', replyData);
        console.log(`✅ Method 2: socket.volatile.emit('feedback:reply') - SENT`);
        
        console.log(`📊 Socket still connected after emit: ${socket.connected}`);
        console.log(`==========================================\n`);
      } catch (emitError) {
        console.error(`❌ Error emitting feedback:reply:`, emitError);
        throw emitError;
      }
    } catch (error) {
      console.error('❌ Error processing feedback:', error);
      const errorResponse = {
        success: false,
        message: 'Error processing feedback: ' + error.message,
      };
      socket.emit('feedback:error', errorResponse);
      if (callback) callback({ received: true, error: errorResponse });
    }
  });

  // Handle disconnection
  socket.on('disconnect', (reason) => {
    console.log(`❌ Client disconnected: ${socket.id}, reason: ${reason}`);
    // Clean up user socket mapping
    for (const [userId, userSocket] of userSockets.entries()) {
      if (userSocket.id === socket.id) {
        userSockets.delete(userId);
        console.log(`🗑️ Removed socket mapping for user ${userId}`);
      }
    }
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error(`❌ Socket error:`, error);
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Rizon Backend Server running on http://localhost:${PORT}`);
  console.log(`🔌 Socket.IO server is ready`);
  console.log(`\n🔌 Socket.IO events:`);
  console.log(`   Emit: 'user:onboarded' - Notify user completed onboarding`);
  console.log(`   Listen: 'user:onboarded:reply' - Receive onboarding confirmation`);
  console.log(`   Listen: 'user:onboarded:notification' - Backend notification when onboarding completes`);
  console.log(`   Emit: 'user:register' - Register userId to socket mapping`);
  console.log(`   Emit: 'feedback:send' - Send user feedback`);
  console.log(`   Listen: 'feedback:reply' - Receive feedback confirmation`);
  console.log(`\n📡 HTTP endpoints:`);
  console.log(`   GET /users/:userId - Get user data`);
  console.log(`   POST /users/:userId/onboard - Simulate onboarding completion`);
  console.log(`   POST /feedback - Submit feedback (HTTP fallback)`);
  console.log(`   GET /health - Health check`);
});
