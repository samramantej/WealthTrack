const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/messages/unread-count — admin gets total unread count
router.get('/unread-count', protect, adminOnly, async (req, res) => {
  try {
    const count = await Message.countDocuments({ sender: 'client', isRead: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/messages — client gets their messages, admin gets all conversations
router.get('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const clientIds = await Message.distinct('clientId');
      const conversations = await Promise.all(clientIds.map(async (clientId) => {
        const client = await User.findById(clientId).select('name email profilePic gender occupation');
        const lastMessage = await Message.findOne({ clientId }).sort({ createdAt: -1 });
        const unreadCount = await Message.countDocuments({ clientId, sender: 'client', isRead: false });
        return { client, lastMessage, unreadCount };
      }));
      // Sort by latest message
      conversations.sort((a, b) => new Date(b.lastMessage?.createdAt) - new Date(a.lastMessage?.createdAt));
      res.json(conversations);
    } else {
      const messages = await Message.find({ clientId: req.user._id }).sort({ createdAt: 1 });
      await Message.updateMany({ clientId: req.user._id, sender: 'admin', isRead: false }, { isRead: true });
      res.json(messages);
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/messages/:clientId — admin views specific client chat
router.get('/:clientId', protect, adminOnly, async (req, res) => {
  try {
    const messages = await Message.find({ clientId: req.params.clientId }).sort({ createdAt: 1 });
    await Message.updateMany({ clientId: req.params.clientId, sender: 'client', isRead: false }, { isRead: true });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/messages — send a message
router.post('/', protect, async (req, res) => {
  try {
    const { text, clientId } = req.body;
    const resolvedClientId = req.user.role === 'admin' ? clientId : req.user._id;
    const message = await Message.create({
      clientId: resolvedClientId,
      sender: req.user.role,
      text,
      isRead: false,
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;