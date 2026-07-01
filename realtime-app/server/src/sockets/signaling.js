// Tracks which socket IDs belong to which room, in memory.
// roomCode -> Set of { socketId, userId, name }
const rooms = new Map();

function getRoomMembers(roomCode) {
  return rooms.get(roomCode) || new Set();
}

function registerSignalingHandlers(io, socket) {
  // Client joins a call room after grabbing local media
  socket.on('join-room', ({ roomCode, name }) => {
    socket.data.roomCode = roomCode;
    socket.data.name = name;

    if (!rooms.has(roomCode)) {
      rooms.set(roomCode, new Set());
    }
    const members = rooms.get(roomCode);

    // Tell the new peer who is already in the room
    const existingPeers = Array.from(members);
    socket.emit('existing-peers', existingPeers);

    // Tell existing peers about the new one
    members.add({ socketId: socket.id, name });
    socket.join(roomCode);
    socket.to(roomCode).emit('peer-joined', { socketId: socket.id, name });
  });

  // Relay SDP offer to a specific peer
  socket.on('webrtc-offer', ({ to, offer }) => {
    io.to(to).emit('webrtc-offer', { from: socket.id, offer });
  });

  // Relay SDP answer to a specific peer
  socket.on('webrtc-answer', ({ to, answer }) => {
    io.to(to).emit('webrtc-answer', { from: socket.id, answer });
  });

  // Relay ICE candidates to a specific peer
  socket.on('ice-candidate', ({ to, candidate }) => {
    io.to(to).emit('ice-candidate', { from: socket.id, candidate });
  });

  // Notify room when this peer starts/stops screen sharing
  socket.on('screen-share-status', ({ sharing }) => {
    const roomCode = socket.data.roomCode;
    if (roomCode) {
      socket.to(roomCode).emit('peer-screen-share', { socketId: socket.id, sharing });
    }
  });

  socket.on('disconnect', () => {
    const roomCode = socket.data.roomCode;
    if (roomCode && rooms.has(roomCode)) {
      const members = rooms.get(roomCode);
      for (const member of members) {
        if (member.socketId === socket.id) {
          members.delete(member);
          break;
        }
      }
      if (members.size === 0) {
        rooms.delete(roomCode);
      }
      socket.to(roomCode).emit('peer-left', { socketId: socket.id });
    }
  });
}

module.exports = { registerSignalingHandlers };
