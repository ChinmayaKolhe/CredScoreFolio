const CreditScore = require('../models/CreditScore');
const User = require('../models/User');
const { generateCreditReport } = require('../utils/generateReport');
const path = require('path');
const fs = require('fs').promises;

// @desc    Generate PDF credit report
// @route   GET /api/report/generate
// @access  Private
exports.generateReport = async (req, res) => {
  try {
    // Get user data
    const user = await User.findById(req.user.id);

    // Get latest credit score
    const creditScore = await CreditScore.findOne({ userId: req.user.id })
      .sort({ createdAt: -1 });

    if (!creditScore) {
      return res.status(404).json({
        success: false,
        message: 'No credit score found. Please calculate your score first.'
      });
    }

    // Generate report filename
    const fileName = `credit-report-${user._id}-${Date.now()}.pdf`;
    const reportsDir = path.join(__dirname, '../reports');
    const filePath = path.join(reportsDir, fileName);

    // Ensure reports directory exists
    try {
      await fs.mkdir(reportsDir, { recursive: true });
    } catch (err) {
      console.error('Directory creation error:', err);
    }

    // Generate PDF
    await generateCreditReport(
      {
        name: user.name,
        email: user.email,
        phone: user.phone
      },
      {
        score: creditScore.score,
        factors: creditScore.factors,
        financialData: creditScore.financialData,
        recommendations: creditScore.recommendations
      },
      filePath
    );

    // Send file
    res.download(filePath, fileName, async (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({
          success: false,
          message: 'Error downloading report'
        });
      }

      // Delete file after download
      try {
        await fs.unlink(filePath);
      } catch (unlinkErr) {
        console.error('File deletion error:', unlinkErr);
      }
    });
  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during report generation',
      error: error.message
    });
  }
};

// @desc    Get report data (JSON)
// @route   GET /api/report/data
// @access  Private
exports.getReportData = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const creditScore = await CreditScore.findOne({ userId: req.user.id })
      .sort({ createdAt: -1 });

    if (!creditScore) {
      return res.status(404).json({
        success: false,
        message: 'No credit score found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email,
          phone: user.phone
        },
        score: creditScore.score,
        factors: creditScore.factors,
        financialData: creditScore.financialData,
        recommendations: creditScore.recommendations,
        generatedAt: new Date()
      }
    });
  } catch (error) {
    console.error('Get report data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
