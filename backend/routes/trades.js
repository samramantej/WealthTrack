const express = require('express');
const Trade = require('../models/Trade');
const Holding = require('../models/Holding');
const User = require('../models/User');
const Stock = require('../models/Stock');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/trades/execute — admin executes a trade for a client
router.post('/execute', protect, adminOnly, async (req, res) => {
  const { clientId, ticker, action, quantity } = req.body;

  if (!clientId || !ticker || !action || !quantity) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const client = await User.findById(clientId);
    if (!client) return res.status(404).json({ message: 'Client not found' });

    const stock = await Stock.findOne({ ticker: ticker.toUpperCase() });
    if (!stock) return res.status(404).json({ message: 'Stock not found' });

    const price = stock.currentPrice;
    const totalValue = parseFloat((price * quantity).toFixed(2));

    if (action === 'BUY') {
      if (client.cashBalance < totalValue) {
        return res.status(400).json({ message: 'Insufficient cash balance' });
      }
      client.cashBalance = parseFloat((client.cashBalance - totalValue).toFixed(2));
      await client.save();

      const holding = await Holding.findOne({ userId: clientId, ticker: ticker.toUpperCase() });
      if (holding) {
        const newQty = holding.quantity + quantity;
        holding.avgBuyPrice = parseFloat(((holding.avgBuyPrice * holding.quantity + price * quantity) / newQty).toFixed(4));
        holding.quantity = newQty;
        await holding.save();
      } else {
        await Holding.create({ userId: clientId, ticker: ticker.toUpperCase(), quantity, avgBuyPrice: price });
      }

    } else if (action === 'SELL') {
      const holding = await Holding.findOne({ userId: clientId, ticker: ticker.toUpperCase() });
      if (!holding || holding.quantity < quantity) {
        return res.status(400).json({ message: 'Insufficient shares to sell' });
      }
      holding.quantity -= quantity;
      await holding.save();
      client.cashBalance = parseFloat((client.cashBalance + totalValue).toFixed(2));
      await client.save();

    } else {
      return res.status(400).json({ message: 'Action must be BUY or SELL' });
    }

    const trade = await Trade.create({
      userId: clientId,
      ticker: ticker.toUpperCase(),
      action,
      quantity,
      priceAtExecution: price,
      totalValue,
    });

    res.status(201).json({ message: `${action} executed successfully`, trade });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;