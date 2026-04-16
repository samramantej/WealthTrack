const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ticker: { type: String, required: true, uppercase: true },
  action: { type: String, enum: ['BUY', 'SELL'], required: true },
  quantity: { type: Number, required: true },
  priceAtExecution: { type: Number, required: true },
  totalValue: { type: Number, required: true },
  executedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Trade', tradeSchema);