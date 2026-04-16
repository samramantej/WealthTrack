const mongoose = require('mongoose');

const holdingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ticker: { type: String, required: true, uppercase: true },
  quantity: { type: Number, required: true, default: 0 },
  avgBuyPrice: { type: Number, required: true, default: 0 },
}, { timestamps: true });

holdingSchema.index({ userId: 1, ticker: 1 }, { unique: true });

module.exports = mongoose.model('Holding', holdingSchema);