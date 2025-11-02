const CreditScore = require('../models/CreditScore');
const User = require('../models/User');
const Document = require('../models/Document');
const { calculateCreditScore, generateRecommendations } = require('../utils/calculateScore');

// @desc    Calculate credit score
// @route   POST /api/score/calculate
// @access  Private
exports.calculateScore = async (req, res) => {
  try {
    const {
      monthlyIncome,
      existingEMIs,
      totalDebt,
      creditLimit,
      creditUsed,
      missedPayments,
      accountAge,
      recentInquiries
    } = req.body;

    // Validate required fields
    if (monthlyIncome === undefined || creditLimit === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide required financial data'
      });
    }

    // Calculate score
    const scoreData = calculateCreditScore({
      monthlyIncome: parseFloat(monthlyIncome) || 0,
      existingEMIs: parseFloat(existingEMIs) || 0,
      totalDebt: parseFloat(totalDebt) || 0,
      creditLimit: parseFloat(creditLimit) || 100000,
      creditUsed: parseFloat(creditUsed) || 0,
      missedPayments: parseInt(missedPayments) || 0,
      accountAge: parseInt(accountAge) || 12,
      recentInquiries: parseInt(recentInquiries) || 0
    });

    // Generate recommendations
    const recommendations = generateRecommendations(scoreData);

    // Save credit score
    const creditScore = await CreditScore.create({
      userId: req.user.id,
      score: scoreData.score,
      factors: scoreData.factors,
      financialData: scoreData.financialData,
      recommendations
    });

    // Update user's credit score
    await User.findByIdAndUpdate(req.user.id, {
      creditScore: scoreData.score,
      lastScoreUpdate: new Date()
    });

    res.status(201).json({
      success: true,
      data: creditScore
    });
  } catch (error) {
    console.error('Calculate score error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during score calculation',
      error: error.message
    });
  }
};

// @desc    Get user's latest credit score
// @route   GET /api/score/latest
// @access  Private
exports.getLatestScore = async (req, res) => {
  try {
    const creditScore = await CreditScore.findOne({ userId: req.user.id })
      .sort({ createdAt: -1 });

    if (!creditScore) {
      return res.status(404).json({
        success: false,
        message: 'No credit score found. Please calculate your score first.'
      });
    }

    res.status(200).json({
      success: true,
      data: creditScore
    });
  } catch (error) {
    console.error('Get latest score error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get credit score history
// @route   GET /api/score/history
// @access  Private
exports.getScoreHistory = async (req, res) => {
  try {
    const scores = await CreditScore.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: scores.length,
      data: scores
    });
  } catch (error) {
    console.error('Get score history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Auto-calculate score from documents
// @route   POST /api/score/auto-calculate
// @access  Private
exports.autoCalculateFromDocuments = async (req, res) => {
  try {
    // Get user's documents
    const documents = await Document.find({ 
      userId: req.user.id,
      status: 'processed'
    });

    if (documents.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No processed documents found. Please upload documents first.'
      });
    }

    // Extract financial data from documents
    let monthlyIncome = 0;
    let accountBalance = 0;
    let hasFinancialData = false;

    documents.forEach(doc => {
      if (doc.extractedData) {
        if (doc.extractedData.monthlySalary) {
          monthlyIncome = Math.max(monthlyIncome, doc.extractedData.monthlySalary);
          hasFinancialData = true;
        }
        if (doc.extractedData.accountBalance) {
          accountBalance = doc.extractedData.accountBalance;
          hasFinancialData = true;
        }
      }
    });

    if (!hasFinancialData) {
      return res.status(400).json({
        success: false,
        message: 'Could not extract sufficient financial data from documents. Please enter manually.'
      });
    }

    // Use extracted data or defaults
    const financialData = {
      monthlyIncome: monthlyIncome || 50000,
      existingEMIs: monthlyIncome * 0.2, // Assume 20% of income
      totalDebt: monthlyIncome * 3, // Assume 3 months salary
      creditLimit: 100000,
      creditUsed: 30000,
      missedPayments: 0,
      accountAge: 24,
      recentInquiries: 1
    };

    // Calculate score
    const scoreData = calculateCreditScore(financialData);
    const recommendations = generateRecommendations(scoreData);

    // Save credit score
    const creditScore = await CreditScore.create({
      userId: req.user.id,
      score: scoreData.score,
      factors: scoreData.factors,
      financialData: scoreData.financialData,
      recommendations
    });

    // Update user's credit score
    await User.findByIdAndUpdate(req.user.id, {
      creditScore: scoreData.score,
      lastScoreUpdate: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Score calculated from uploaded documents',
      data: creditScore
    });
  } catch (error) {
    console.error('Auto calculate error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during auto calculation',
      error: error.message
    });
  }
};

// @desc    Get score by ID
// @route   GET /api/score/:id
// @access  Private
exports.getScoreById = async (req, res) => {
  try {
    const creditScore = await CreditScore.findById(req.params.id);

    if (!creditScore) {
      return res.status(404).json({
        success: false,
        message: 'Credit score not found'
      });
    }

    // Check ownership
    if (creditScore.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this score'
      });
    }

    res.status(200).json({
      success: true,
      data: creditScore
    });
  } catch (error) {
    console.error('Get score by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
