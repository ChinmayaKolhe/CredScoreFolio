const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  uploadDocument,
  getUserDocuments,
  getDocument,
  deleteDocument,
  getAllDocuments,
  updateDocumentStatus
} = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF and image files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: fileFilter
});

// User routes
router.post('/', protect, upload.single('document'), uploadDocument);
router.get('/documents', protect, getUserDocuments);
router.get('/documents/:id', protect, getDocument);
router.delete('/documents/:id', protect, deleteDocument);

// Admin routes
router.get('/admin/documents', protect, authorize('admin'), getAllDocuments);
router.put('/admin/documents/:id', protect, authorize('admin'), updateDocumentStatus);

module.exports = router;
