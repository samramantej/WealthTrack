const express = require('express');
const Stock = require('../models/Stock');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/stocks/prices
router.get('/prices', protect, async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ ticker: 1 });
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;