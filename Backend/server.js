const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

// Configure CORS
app.use(cors());

// Socket.io server with CORS
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:5173"], // Vite default ports
    methods: ["GET", "POST"],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// ============================================================================
// IN-MEMORY DATA STORAGE
// ============================================================================

const onlineUsers = new Map(); // userId -> { socketId, username, avatar, status }
const messageHistory = []; // Store last 100 messages
const MAX_HISTORY = 100;
const typingUsers = new Map(); // userId -> timestamp

// ============================================================================
// SOCKET.IO CONNECTION HANDLER
// ============================================================================

io.on("connection", (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  let currentUser = null;

  // -------------------------------------------------------------------------
  // USER AUTHENTICATION & REGISTRATION
  // -------------------------------------------------------------------------

  socket.on("user:register", (userData) => {
    const { userId, username, avatar } = userData;

    currentUser = {
      userId,
      username,
      avatar: avatar || generateAvatar(username),
      socketId: socket.id,
      status: "online",
      lastActive: Date.now(),
    };

    onlineUsers.set(userId, currentUser);

    console.log(`👤 User registered: ${username} (${userId})`);

    // Send acknowledgment with user data
    socket.emit("user:registered", {
      success: true,
      user: currentUser,
    });

    // Send current online users list to the new user
    const usersList = Array.from(onlineUsers.values());
    socket.emit("users:list", usersList);

    // Broadcast new user joined to everyone else
    socket.broadcast.emit("user:joined", currentUser);

    // Send message history to the new user
    socket.emit("messages:history", messageHistory);

    // Update user count for everyone
    io.emit("users:count", onlineUsers.size);
  });

  // -------------------------------------------------------------------------
  // MESSAGE HANDLING
  // -------------------------------------------------------------------------

  socket.on("message:send", (messageData) => {
    const message = {
      ...messageData,
      timestamp: Date.now(),
      status: "sent",
    };

    // Store in history (keep last 100 messages)
    messageHistory.push(message);
    if (messageHistory.length > MAX_HISTORY) {
      messageHistory.shift();
    }

    console.log(`💬 Message from ${message.username}: ${message.content}`);

    // Broadcast message to all connected clients INCLUDING sender
    io.emit("message:received", message);

    // Send delivery confirmation to sender
    socket.emit("message:delivered", {
      messageId: message.id,
      timestamp: message.timestamp,
    });
  });

  // -------------------------------------------------------------------------
  // TYPING INDICATORS
  // -------------------------------------------------------------------------

  socket.on("typing:start", (data) => {
    if (!currentUser) return;

    typingUsers.set(currentUser.userId, Date.now());

    // Broadcast to everyone except sender
    socket.broadcast.emit("typing:user", {
      userId: currentUser.userId,
      username: currentUser.username,
      isTyping: true,
    });

    console.log(`⌨️  ${currentUser.username} is typing...`);
  });

  socket.on("typing:stop", (data) => {
    if (!currentUser) return;

    typingUsers.delete(currentUser.userId);

    socket.broadcast.emit("typing:user", {
      userId: currentUser.userId,
      username: currentUser.username,
      isTyping: false,
    });
  });

  // -------------------------------------------------------------------------
  // PRESENCE & HEARTBEAT
  // -------------------------------------------------------------------------

  socket.on("ping", () => {
    socket.emit("pong");

    if (currentUser) {
      currentUser.lastActive = Date.now();
      onlineUsers.set(currentUser.userId, currentUser);
    }
  });

  // -------------------------------------------------------------------------
  // DISCONNECT HANDLER
  // -------------------------------------------------------------------------

  socket.on("disconnect", () => {
    console.log(`❌ Client disconnected: ${socket.id}`);

    if (currentUser) {
      // Remove from online users
      onlineUsers.delete(currentUser.userId);
      typingUsers.delete(currentUser.userId);

      // Notify others that user left
      socket.broadcast.emit("user:left", {
        userId: currentUser.userId,
        username: currentUser.username,
      });

      // Update user count
      io.emit("users:count", onlineUsers.size);

      console.log(`👋 ${currentUser.username} left the chat`);
    }
  });

  // -------------------------------------------------------------------------
  // ERROR HANDLING
  // -------------------------------------------------------------------------

  socket.on("error", (error) => {
    console.error("Socket error:", error);
  });

  // -------------------------------------------------------------------------
  // USER UPDATE (edit profile/name)
  // -------------------------------------------------------------------------

  socket.on("user:update", (updateData) => {
    if (!currentUser) return;

    const { username, avatar, status } = updateData || {};

    if (username) currentUser.username = username;
    if (avatar) currentUser.avatar = avatar;
    if (status) currentUser.status = status;

    // Persist update in onlineUsers map
    onlineUsers.set(currentUser.userId, currentUser);

    console.log(
      `✏️  User updated: ${currentUser.username} (${currentUser.userId})`
    );

    // Notify everyone about the update
    io.emit("user:updated", currentUser);

    // Also emit updated users list for clients that rely on it
    io.emit("users:list", Array.from(onlineUsers.values()));
  });
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function generateAvatar(username) {
  const colors = ["#3B82F6", "#10B981", "#8B5CF6", "#EC4899", "#F59E0B"];
  const index = username.charCodeAt(0) % colors.length;
  return colors[index];
}

// Clean up old typing indicators every 5 seconds
setInterval(() => {
  const now = Date.now();
  for (const [userId, timestamp] of typingUsers.entries()) {
    if (now - timestamp > 5000) {
      typingUsers.delete(userId);
      io.emit("typing:user", {
        userId,
        isTyping: false,
      });
    }
  }
}, 5000);

// ============================================================================
// REST API ENDPOINTS (Optional)
// ============================================================================

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    onlineUsers: onlineUsers.size,
    messagesInHistory: messageHistory.length,
    uptime: process.uptime(),
  });
});

app.get("/api/messages", (req, res) => {
  res.json({
    messages: messageHistory,
    total: messageHistory.length,
  });
});

app.get("/api/users", (req, res) => {
  res.json({
    users: Array.from(onlineUsers.values()),
    total: onlineUsers.size,
  });
});

// ============================================================================
// SERVER START
// ============================================================================

const PORT = 5050;

server.listen(PORT, () => {
  console.log("\n🚀 Real-Time Chat Server Started!");
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
  console.log("\n✨ Ready to accept connections...\n");
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(() => {
    console.log("HTTP server closed");
  });
});
