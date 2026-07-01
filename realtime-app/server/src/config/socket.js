const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { registerSignalingHandlers } = require('../sockets/signaling');
const { registerWhiteboardHandlers } = require('../sockets/whiteboard');
const { registerChatHandlers } = require('../sockets/chat');

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] }
  });

  // Require a valid JWT on the socket handshake before allowing any events
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.data.userId = payload.id;
      socket.data.userName = payload.name;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id, socket.data.userName);

    registerSignalingHandlers(io, socket);
    registerWhiteboardHandlers(io, socket);
    registerChatHandlers(io, socket);
  });

  return io;
}

module.exports = initSocket;
