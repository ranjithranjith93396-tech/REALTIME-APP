const express = require('express');
const multer = require('multer');
const authMiddleware = require('../middleware/authMiddleware');
const { uploadFile, listFiles, downloadFile } = require('../controllers/fileController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB cap

router.post('/upload', authMiddleware, upload.single('file'), uploadFile);
router.get('/room/:roomCode', authMiddleware, listFiles);
router.get('/download/:id', authMiddleware, downloadFile);

module.exports = router;
