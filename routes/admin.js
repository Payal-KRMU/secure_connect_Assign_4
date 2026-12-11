const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Note = require('../models/Note');
const { authenticate, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// RBAC: everything below needs a valid token AND the admin role
router.use(authenticate, authorizeRoles('admin'));

// GET /api/admin/users
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: 1 });
  res.json(users);
});

// GET /api/admin/notes  (all notes, any owner)
router.get('/notes', async (req, res) => {
  const notes = await Note.find().sort({ createdAt: 1 });
  res.json(notes);
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid user id' });
  }
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'Admins cannot delete themselves' });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  await Note.deleteMany({ owner: user._id });
  res.json({ message: 'User and their notes deleted' });
});

module.exports = router;
