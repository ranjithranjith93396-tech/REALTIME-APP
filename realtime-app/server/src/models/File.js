const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true },
    uploaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalName: { type: String, required: true },
    storedName: { type: String, required: true }, // encrypted file name on disk
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    iv: { type: String, required: true } // AES initialization vector, needed for decryption
  },
  { timestamps: true }
);

module.exports = mongoose.model('File', fileSchema);
