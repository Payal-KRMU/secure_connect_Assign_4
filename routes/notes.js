const express = require('express');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const emitter = require('../events/appEvents');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate); // every notes route is protected

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid note id' });
  }
  next();
}

// POST /api/notes
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body || {};
    if (!title || !content) {
      return res.status(400).json({ message: 'title and content are required' });
    }
    const note = await Note.create({ title, content, owner: req.user.id });
    emitter.emit('note:created', note);
    res.status(201).json(note);
  } catch (err) {
    console.error('[notes:create]', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/notes  (only the logged-in user's notes)
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/notes/:id
router.get('/:id', checkId, async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/notes/:id
router.put('/:id', checkId, async (req, res) => {
  try {
    const { title, content } = req.body || {};
    if (!title && !content) {
      return res.status(400).json({ message: 'Provide title and/or content to update' });
    }
    const update = {};
    if (title) update.title = title;
    if (content) update.content = content;

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      update,
      { new: true, runValidators: true }
    );
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/notes/:id
router.delete('/:id', checkId, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    emitter.emit('note:deleted', note);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
