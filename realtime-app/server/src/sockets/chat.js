function registerChatHandlers(io, socket) {
  socket.on('chat-message', ({ roomCode, name, message }) => {
    const payload = { name, message, ts: Date.now() };
    socket.to(roomCode).emit('chat-message', payload);
  });
}

module.exports = { registerChatHandlers };
