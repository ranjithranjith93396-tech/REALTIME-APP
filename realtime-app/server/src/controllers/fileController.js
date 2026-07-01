const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const File = require('../models/File');
const { encryptBuffer, decryptBuffer } = require('../utils/encryption');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

async function uploadFile(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const { roomCode } = req.body;
    if (!roomCode) {
      return res.status(400).json({ message: 'roomCode is required' });
    }

    const { encrypted, iv } = encryptBuffer(req.file.buffer);
    const storedName = crypto.randomBytes(16).toString('hex');
    fs.writeFileSync(path.join(UPLOAD_DIR, storedName), encrypted);

    const fileDoc = await File.create({
      roomCode,
      uploaderId: req.user.id,
      originalName: req.file.originalname,
      storedName,
      mimeType: req.file.mimetype,
      size: req.file.size,
      iv
    });

    res.status(201).json({
      id: fileDoc._id,
      originalName: fileDoc.originalName,
      size: fileDoc.size,
      uploadedAt: fileDoc.createdAt
    });
  } catch (err) {
    next(err);
  }
}

async function listFiles(req, res, next) {
  try {
    const files = await File.find({ roomCode: req.params.roomCode })
      .select('originalName size createdAt uploaderId')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (err) {
    next(err);
  }
}

async function downloadFile(req, res, next) {
  try {
    const fileDoc = await File.findById(req.params.id);
    if (!fileDoc) {
      return res.status(404).json({ message: 'File not found' });
    }

    const encrypted = fs.readFileSync(path.join(UPLOAD_DIR, fileDoc.storedName));
    const decrypted = decryptBuffer(encrypted, fileDoc.iv);

    res.set({
      'Content-Type': fileDoc.mimeType,
      'Content-Disposition': `attachment; filename="${fileDoc.originalName}"`
    });
    res.send(decrypted);
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadFile, listFiles, downloadFile };
