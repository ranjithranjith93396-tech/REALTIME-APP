const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { createRoom, getRoom } = require('../controllers/roomController');

const router = express.Router();

router.post('/', authMiddleware, createRoom);
router.get('/:code', authMiddleware, getRoom);

module.exports = router;
