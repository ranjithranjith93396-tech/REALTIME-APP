const crypto = require('crypto');
const Room = require('../models/Room');

function generateRoomCode() {
  return crypto.randomBytes(4).toString('hex'); // 8-char code
}

async function createRoom(req, res, next) {
  try {
    let roomCode;
    let exists = true;
    // ensure uniqueness
    while (exists) {
      roomCode = generateRoomCode();
      exists = await Room.findOne({ roomCode });
    }

    const room = await Room.create({ roomCode, hostId: req.user.id });
    res.status(201).json({ roomCode: room.roomCode });
  } catch (err) {
    next(err);
  }
}

async function getRoom(req, res, next) {
  try {
    const room = await Room.findOne({ roomCode: req.params.code, isActive: true });
    if (!room) {
      return res.status(404).json({ message: 'Room not found or inactive' });
    }
    res.json({ roomCode: room.roomCode, hostId: room.hostId });
  } catch (err) {
    next(err);
  }
}

module.exports = { createRoom, getRoom };
