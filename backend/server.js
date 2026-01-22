const { createServer } = require('http');
const { Server } = require('socket.io');

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: {
    origin: '*', // In production, specify our mobile app's origin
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
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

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

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(users[userId]));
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

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      user: users[userId],
    }));
    return;
  }

  // GET /health - Health check
  if (req.method === 'GET' && path === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  // 404 for other routes
  res.writeHead(404, { 'Content-Type': 'application/json' });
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
  console.log(`\n📡 HTTP endpoints:`);
  console.log(`   GET /users/:userId - Get user data`);
  console.log(`   POST /users/:userId/onboard - Simulate onboarding completion`);
  console.log(`   GET /health - Health check`);
});
