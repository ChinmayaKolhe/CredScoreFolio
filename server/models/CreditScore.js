const mongoose = require('mongoose');

const creditScoreSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 300,
    max: 850
  },
  factors: {
    paymentHistory: {
      score: { type: Number, default: 0 },
      weight: { type: Number, default: 35 }
    },
    creditUtilization: {
      score: { type: Number, default: 0 },
      weight: { type: Number, default: 30 }
    },
    creditAge: {
      score: { type: Number, default: 0 },
      weight: { type: Number, default: 15 }
    },
    creditMix: {
      score: { type: Number, default: 0 },
      weight: { type: Number, default: 10 }
    },
    recentInquiries: {
      score: { type: Number, default: 0 },
      weight: { type: Number, default: 10 }
    }
  },
  financialData: {
    monthlyIncome: { type: Number, default: 0 },
    existingEMIs: { type: Number, default: 0 },
    totalDebt: { type: Number, default: 0 },
    creditLimit: { type: Number, default: 0 },
    creditUsed: { type: Number, default: 0 },
    missedPayments: { type: Number, default: 0 },
    accountAge: { type: Number, default: 0 }
  },
  recommendations: [{
    category: String,
    suggestion: String,
    impact: { type: String, enum: ['high', 'medium', 'low'] }
  }],
  calculatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('CreditScore', creditScoreSchema);
