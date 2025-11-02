const express = require('express');
const router = express.Router();
const {
  generateReport,
  getReportData
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/generate', protect, generateReport);
router.get('/data', protect, getReportData);

module.exports = router;
