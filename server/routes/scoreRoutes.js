const express = require('express');
const router = express.Router();
const {
  calculateScore,
  getLatestScore,
  getScoreHistory,
  autoCalculateFromDocuments,
  getScoreById
} = require('../controllers/scoreController');
const { protect } = require('../middleware/authMiddleware');

router.post('/calculate', protect, calculateScore);
router.post('/auto-calculate', protect, autoCalculateFromDocuments);
router.get('/latest', protect, getLatestScore);
router.get('/history', protect, getScoreHistory);
router.get('/:id', protect, getScoreById);

module.exports = router;
