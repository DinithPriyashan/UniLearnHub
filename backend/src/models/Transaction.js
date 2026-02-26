const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, default: () => uuidv4().toUpperCase().replace(/-/g, '').slice(0, 16) },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['card', 'wallet', 'bank'], default: 'card' },
  cardLast4: { type: String },
  status: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
