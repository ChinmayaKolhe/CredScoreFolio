const Document = require('../models/Document');
const { extractDocumentData } = require('../utils/ocrExtract');
const path = require('path');
const fs = require('fs').promises;

// @desc    Upload document
// @route   POST /api/upload
// @access  Private
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    const { documentType } = req.body;

    if (!documentType) {
      return res.status(400).json({
        success: false,
        message: 'Please specify document type'
      });
    }

    // Create document record
    const document = await Document.create({
      userId: req.user.id,
      documentType,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      status: 'pending'
    });

    // Extract data from document (async process)
    try {
      console.log(`\n🔍 Starting data extraction for ${documentType}...`);
      const extractedData = await extractDocumentData(req.file.path, documentType);
      
      // Check if extraction was successful
      if (extractedData && Object.keys(extractedData).length > 2) {
        document.extractedData = extractedData;
        document.status = 'processed';
        console.log(`✅ Data extraction successful for ${documentType}`);
      } else {
        document.extractedData = { 
          error: 'Minimal data extracted',
          message: 'Please ensure the document is clear and readable'
        };
        document.status = 'processed';
        console.log(`⚠️ Minimal data extracted from ${documentType}`);
      }
      await document.save();
    } catch (extractError) {
      console.error('❌ Extraction error:', extractError.message);
      console.error('Stack:', extractError.stack);
      document.extractedData = { 
        error: 'Failed to extract data',
        details: extractError.message,
        message: 'Please try uploading a clearer image or PDF'
      };
      document.status = 'processed';
      await document.save();
    }

    res.status(201).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during upload',
      error: error.message
    });
  }
};

// @desc    Get all documents for user
// @route   GET /api/upload/documents
// @access  Private
exports.getUserDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents
    });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single document
// @route   GET /api/upload/documents/:id
// @access  Private
exports.getDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this document'
      });
    }

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete document
// @route   DELETE /api/upload/documents/:id
// @access  Private
exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check ownership
    if (document.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this document'
      });
    }

    // Delete file from filesystem
    try {
      await fs.unlink(document.filePath);
    } catch (fileError) {
      console.error('File deletion error:', fileError);
    }

    await document.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all documents (Admin)
// @route   GET /api/upload/admin/documents
// @access  Private/Admin
exports.getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents
    });
  } catch (error) {
    console.error('Get all documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update document status (Admin)
// @route   PUT /api/upload/admin/documents/:id
// @access  Private/Admin
exports.updateDocumentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const document = await Document.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('Update document status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
