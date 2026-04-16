const express = require('express');
const Holding = require('../models/Holding');
const Trade = require('../models/Trade');
const Stock = require('../models/Stock');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const buildPortfolio = async (userId) => {
  const user = await User.findById(userId).select('-password');
  const holdings = await Holding.find({ userId, quantity: { $gt: 0 } });
  const trades = await Trade.find({ userId }).sort({ executedAt: -1 });

  let totalMarketValue = 0;
  let totalCostBasis = 0;

  const enrichedHoldings = await Promise.all(holdings.map(async (h) => {
    const stock = await Stock.findOne({ ticker: h.ticker });
    const currentPrice = stock?.currentPrice || h.avgBuyPrice;
    const marketValue = currentPrice * h.quantity;
    const costBasis = h.avgBuyPrice * h.quantity;
    const pnl = marketValue - costBasis;
    const pnlPercent = costBasis > 0 ? ((pnl / costBasis) * 100).toFixed(2) : 0;

    totalMarketValue += marketValue;
    totalCostBasis += costBasis;

    return {
      ticker: h.ticker,
      company: stock?.company || h.ticker,
      quantity: h.quantity,
      avgBuyPrice: h.avgBuyPrice,
      currentPrice,
      marketValue: parseFloat(marketValue.toFixed(2)),
      pnl: parseFloat(pnl.toFixed(2)),
      pnlPercent: parseFloat(pnlPercent),
    };
  }));

  return {
    user: { id: user._id, name: user.name, email: user.email },
    cashBalance: user.cashBalance,
    totalMarketValue: parseFloat(totalMarketValue.toFixed(2)),
    portfolioValue: parseFloat((totalMarketValue + user.cashBalance).toFixed(2)),
    totalPnl: parseFloat((totalMarketValue - totalCostBasis).toFixed(2)),
    holdings: enrichedHoldings,
    trades,
  };
};

// GET /api/portfolio — client sees their own
router.get('/', protect, async (req, res) => {
  try {
    const data = await buildPortfolio(req.user._id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/portfolio/all — admin sees all clients (MUST be before /:clientId)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const clients = await User.find({ role: 'client' }).select('-password');
    const summaries = await Promise.all(clients.map(async (client) => {
      const holdings = await Holding.find({ userId: client._id, quantity: { $gt: 0 } });
      const trades = await Trade.countDocuments({ userId: client._id });

      let totalMarketValue = 0;
      let totalCostBasis = 0;

      await Promise.all(holdings.map(async (h) => {
        const stock = await Stock.findOne({ ticker: h.ticker });
        const currentPrice = stock?.currentPrice || h.avgBuyPrice;
        totalMarketValue += currentPrice * h.quantity;
        totalCostBasis += h.avgBuyPrice * h.quantity;
      }));

      const totalPnl = totalMarketValue - totalCostBasis;
      const portfolioValue = totalMarketValue + client.cashBalance;

      return {
        id: client._id,
        name: client.name,
        email: client.email,
        profilePic: client.profilePic,
        gender: client.gender,
        occupation: client.occupation,
        cashBalance: parseFloat(client.cashBalance.toFixed(2)),
        totalMarketValue: parseFloat(totalMarketValue.toFixed(2)),
        portfolioValue: parseFloat(portfolioValue.toFixed(2)),
        totalPnl: parseFloat(totalPnl.toFixed(2)),
        holdingsCount: holdings.length,
        tradesCount: trades,
      };
    }));

    res.json(summaries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/portfolio/:clientId — admin sees any client
router.get('/:clientId', protect, adminOnly, async (req, res) => {
  try {
    const data = await buildPortfolio(req.params.clientId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;