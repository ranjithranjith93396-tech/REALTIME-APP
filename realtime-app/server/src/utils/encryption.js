const crypto = require('crypto');

const ALGO = 'aes-256-cbc';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); // must be 32 bytes (64 hex chars)

// Encrypts a Buffer, returns { encrypted: Buffer, iv: hex string }
function encryptBuffer(buffer) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return { encrypted, iv: iv.toString('hex') };
}

// Decrypts a Buffer using the stored hex iv, returns plaintext Buffer
function decryptBuffer(buffer, ivHex) {
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
  return Buffer.concat([decipher.update(buffer), decipher.final()]);
}

module.exports = { encryptBuffer, decryptBuffer };
