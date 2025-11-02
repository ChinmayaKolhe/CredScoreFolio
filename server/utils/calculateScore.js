// Credit Score Calculation Engine
// Score range: 300-850 (similar to FICO/CIBIL)

exports.calculateCreditScore = (financialData) => {
  const {
    monthlyIncome = 0,
    existingEMIs = 0,
    totalDebt = 0,
    creditLimit = 100000,
    creditUsed = 0,
    missedPayments = 0,
    accountAge = 12, // months
    recentInquiries = 0
  } = financialData;

  // Initialize factors
  const factors = {
    paymentHistory: { score: 0, weight: 35 },
    creditUtilization: { score: 0, weight: 30 },
    creditAge: { score: 0, weight: 15 },
    creditMix: { score: 0, weight: 10 },
    recentInquiries: { score: 0, weight: 10 }
  };

  // 1. Payment History (35%)
  if (missedPayments === 0) {
    factors.paymentHistory.score = 100;
  } else if (missedPayments <= 2) {
    factors.paymentHistory.score = 70;
  } else if (missedPayments <= 5) {
    factors.paymentHistory.score = 40;
  } else {
    factors.paymentHistory.score = 20;
  }

  // 2. Credit Utilization (30%)
  const utilizationRatio = creditLimit > 0 ? (creditUsed / creditLimit) * 100 : 0;
  if (utilizationRatio <= 10) {
    factors.creditUtilization.score = 100;
  } else if (utilizationRatio <= 30) {
    factors.creditUtilization.score = 85;
  } else if (utilizationRatio <= 50) {
    factors.creditUtilization.score = 60;
  } else if (utilizationRatio <= 75) {
    factors.creditUtilization.score = 35;
  } else {
    factors.creditUtilization.score = 15;
  }

  // 3. Credit Age (15%)
  if (accountAge >= 60) {
    factors.creditAge.score = 100;
  } else if (accountAge >= 36) {
    factors.creditAge.score = 80;
  } else if (accountAge >= 24) {
    factors.creditAge.score = 60;
  } else if (accountAge >= 12) {
    factors.creditAge.score = 40;
  } else {
    factors.creditAge.score = 20;
  }

  // 4. Credit Mix (10%)
  // Simplified: based on debt-to-income ratio
  const debtToIncomeRatio = monthlyIncome > 0 ? (existingEMIs / monthlyIncome) * 100 : 0;
  if (debtToIncomeRatio <= 20) {
    factors.creditMix.score = 100;
  } else if (debtToIncomeRatio <= 40) {
    factors.creditMix.score = 70;
  } else if (debtToIncomeRatio <= 60) {
    factors.creditMix.score = 40;
  } else {
    factors.creditMix.score = 20;
  }

  // 5. Recent Inquiries (10%)
  if (recentInquiries === 0) {
    factors.recentInquiries.score = 100;
  } else if (recentInquiries <= 2) {
    factors.recentInquiries.score = 80;
  } else if (recentInquiries <= 4) {
    factors.recentInquiries.score = 50;
  } else {
    factors.recentInquiries.score = 20;
  }

  // Calculate weighted score
  let totalScore = 0;
  Object.values(factors).forEach(factor => {
    totalScore += (factor.score * factor.weight) / 100;
  });

  // Convert to 300-850 scale
  const creditScore = Math.round(300 + (totalScore * 5.5));
  const finalScore = Math.min(850, Math.max(300, creditScore));

  return {
    score: finalScore,
    factors,
    financialData: {
      monthlyIncome,
      existingEMIs,
      totalDebt,
      creditLimit,
      creditUsed,
      missedPayments,
      accountAge
    }
  };
};

// Generate recommendations based on score
exports.generateRecommendations = (scoreData) => {
  const recommendations = [];
  const { factors, financialData } = scoreData;

  // Payment History recommendations
  if (factors.paymentHistory.score < 70) {
    recommendations.push({
      category: 'Payment History',
      suggestion: 'Set up automatic payments to avoid missing due dates. Payment history is the most important factor.',
      impact: 'high'
    });
  }

  // Credit Utilization recommendations
  if (factors.creditUtilization.score < 70) {
    recommendations.push({
      category: 'Credit Utilization',
      suggestion: 'Try to keep your credit utilization below 30%. Pay down existing balances.',
      impact: 'high'
    });
  }

  // Credit Age recommendations
  if (factors.creditAge.score < 60) {
    recommendations.push({
      category: 'Credit Age',
      suggestion: 'Keep older accounts open to increase average account age. Time will improve this factor.',
      impact: 'medium'
    });
  }

  // Debt-to-Income recommendations
  const dtiRatio = financialData.monthlyIncome > 0 
    ? (financialData.existingEMIs / financialData.monthlyIncome) * 100 
    : 0;
  
  if (dtiRatio > 40) {
    recommendations.push({
      category: 'Debt Management',
      suggestion: 'Your debt-to-income ratio is high. Consider debt consolidation or increasing income.',
      impact: 'high'
    });
  }

  // Recent Inquiries recommendations
  if (factors.recentInquiries.score < 70) {
    recommendations.push({
      category: 'Credit Inquiries',
      suggestion: 'Limit new credit applications. Multiple inquiries can lower your score.',
      impact: 'low'
    });
  }

  // General recommendations
  if (scoreData.score < 650) {
    recommendations.push({
      category: 'Overall Score',
      suggestion: 'Focus on paying all bills on time and reducing credit card balances for fastest improvement.',
      impact: 'high'
    });
  }

  return recommendations;
};
