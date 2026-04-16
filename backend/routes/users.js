const express = require('express');
const User = require('../models/User');
const Holding = require('../models/Holding');
const Trade = require('../models/Trade');
const Message = require('../models/Message');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/users — get all clients
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'client' }).select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/add-client — admin adds a client with full profile
router.post('/add-client', protect, adminOnly, async (req, res) => {
  try {
    const { name, email, password, age, occupation, address, annualIncome, profilePic } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const user = await User.create({
      name, email, password,
      role: 'client',
      age, occupation, address, annualIncome, profilePic,
      cashBalance: 0,
    });

    res.status(201).json({
      message: 'Client created successfully',
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/:id — admin edits client info
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, age, occupation, address, annualIncome, profilePic } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'client') return res.status(404).json({ message: 'Client not found' });

    if (name) user.name = name;
    if (age) user.age = age;
    if (occupation !== undefined) user.occupation = occupation;
    if (address !== undefined) user.address = address;
    if (annualIncome !== undefined) user.annualIncome = annualIncome;
    if (profilePic !== undefined) user.profilePic = profilePic;

    await user.save();
    res.json({ message: 'Client updated', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/:id/balance — admin adjusts client cash balance
router.put('/:id/balance', protect, adminOnly, async (req, res) => {
  try {
    const { amount } = req.body;
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'client') return res.status(404).json({ message: 'Client not found' });

    user.cashBalance = parseFloat((user.cashBalance + amount).toFixed(2));
    await user.save();
    res.json({ message: 'Balance updated', cashBalance: user.cashBalance });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/users/:id — admin deletes client + all their data
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'client') return res.status(404).json({ message: 'Client not found' });

    await User.findByIdAndDelete(req.params.id);
    await Holding.deleteMany({ userId: req.params.id });
    await Trade.deleteMany({ userId: req.params.id });
    await Message.deleteMany({ clientId: req.params.id });

    res.json({ message: 'Client and all associated data deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;