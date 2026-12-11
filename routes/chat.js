const express = require('express');
const Message = require('../models/Message');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/chat/:room  -> last 50 messages (protected)
router.get('/:room', authenticate, async (req, res) => {
  const msgs = await Message.find({ room: req.params.room })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('-__v');
  res.json(msgs.reverse());
});

module.exports = router;
