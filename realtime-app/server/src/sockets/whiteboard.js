// In-memory stroke history per room, so late joiners can replay the board.
// roomCode -> array of stroke objects
const boardHistory = new Map();

function registerWhiteboardHandlers(io, socket) {
  socket.on('whiteboard-join', ({ roomCode }) => {
    const history = boardHistory.get(roomCode) || [];
    socket.emit('whiteboard-history', history);
  });

  socket.on('whiteboard-draw', (stroke) => {
    // stroke: { roomCode, x0, y0, x1, y1, color, width }
    const { roomCode } = stroke;
    if (!boardHistory.has(roomCode)) {
      boardHistory.set(roomCode, []);
    }
    boardHistory.get(roomCode).push(stroke);
    socket.to(roomCode).emit('whiteboard-draw', stroke);
  });

  socket.on('whiteboard-clear', ({ roomCode }) => {
    boardHistory.set(roomCode, []);
    socket.to(roomCode).emit('whiteboard-clear');
  });
}

module.exports = { registerWhiteboardHandlers };
