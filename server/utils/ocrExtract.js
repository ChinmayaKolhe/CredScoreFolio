const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const fs = require('fs').promises;
const path = require('path');

// Configure Tesseract worker
let worker = null;

const initWorker = async () => {
  if (!worker) {
    worker = await Tesseract.createWorker('eng', 1, {
      langPath: path.join(__dirname, '..'),
      logger: m => {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      }
    });
  }
  return worker;
};

// Extract text from image using OCR
exports.extractFromImage = async (filePath) => {
  try {
    console.log(`Starting OCR extraction for: ${filePath}`);
    const worker = await initWorker();
    const { data: { text } } = await worker.recognize(filePath);
    console.log(`OCR extraction completed. Text length: ${text.length}`);
    console.log(`Extracted text preview: ${text.substring(0, 200)}...`);
    return text;
  } catch (error) {
    console.error('OCR Error:', error.message);
    console.error('OCR Error Stack:', error.stack);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
};

// Extract text from PDF
exports.extractFromPDF = async (filePath) => {
  try {
    console.log(`Starting PDF extraction for: ${filePath}`);
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    console.log(`PDF extraction completed. Text length: ${data.text.length}`);
    console.log(`Extracted text preview: ${data.text.substring(0, 200)}...`);
    return data.text;
  } catch (error) {
    console.error('PDF Parse Error:', error.message);
    console.error('PDF Error Stack:', error.stack);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

// Parse financial data from extracted text
exports.parseFinancialData = (text, documentType) => {
  console.log(`Parsing financial data for document type: ${documentType}`);
  
  const data = {
    documentType,
    extractedText: text.substring(0, 500) // Store only first 500 chars to save space
  };

  // Normalize text for better matching
  const normalizedText = text.replace(/\s+/g, ' ').toUpperCase();

  // Extract PAN number - Format: ABCDE1234F
  const panMatch = text.match(/[A-Z]{5}[0-9]{4}[A-Z]{1}/g);
  if (panMatch && panMatch.length > 0) {
    data.panNumber = panMatch[0];
    console.log(`✓ PAN Number found: ${data.panNumber}`);
  }

  // Extract Aadhaar number - Format: 1234 5678 9012 or 123456789012
  const aadhaarMatch = text.match(/\d{4}[\s-]?\d{4}[\s-]?\d{4}/g);
  if (aadhaarMatch && aadhaarMatch.length > 0) {
    data.aadhaarNumber = aadhaarMatch[0].replace(/[\s-]/g, '');
    console.log(`✓ Aadhaar Number found: ${data.aadhaarNumber.substring(0, 4)}****`);
  }

  // Extract monetary amounts - Multiple patterns
  const amountPatterns = [
    /(?:Rs\.?|₹|INR)\s*([\d,]+(?:\.\d{2})?)/gi,
    /([\d,]+(?:\.\d{2})?)\s*(?:Rs\.?|₹|INR)/gi,
    /\b([\d,]{4,})(?:\.\d{2})?\b/g // Numbers with commas
  ];
  
  let amounts = [];
  amountPatterns.forEach(pattern => {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      const cleaned = match[1].replace(/[Rs₹.,\sINR]/gi, '');
      const amount = parseFloat(cleaned);
      if (!isNaN(amount) && amount > 0 && amount < 10000000) { // Reasonable range
        amounts.push(amount);
      }
    }
  });
  
  if (amounts.length > 0) {
    data.amounts = [...new Set(amounts)].sort((a, b) => b - a); // Remove duplicates and sort
    console.log(`✓ Found ${data.amounts.length} monetary amounts`);
  }

  // Extract salary information
  if (documentType === 'Salary Slip') {
    // Look for salary keywords
    const salaryKeywords = ['GROSS', 'NET PAY', 'NET SALARY', 'TOTAL EARNINGS', 'BASIC SALARY', 'BASIC PAY'];
    let maxSalary = 0;
    
    salaryKeywords.forEach(keyword => {
      const regex = new RegExp(`${keyword}[\\s:]*(?:Rs\\.?|₹|INR)?[\\s]*([\\d,]+(?:\\.\\d{2})?)`, 'gi');
      const matches = text.matchAll(regex);
      for (const match of matches) {
        const cleaned = match[1].replace(/[,\s]/g, '');
        const amount = parseFloat(cleaned);
        if (!isNaN(amount) && amount > maxSalary) {
          maxSalary = amount;
        }
      }
    });
    
    if (maxSalary > 0) {
      data.monthlySalary = maxSalary;
      console.log(`✓ Monthly Salary found: ₹${data.monthlySalary}`);
    } else if (data.amounts && data.amounts.length > 0) {
      // Fallback: use the largest amount
      data.monthlySalary = Math.max(...data.amounts);
      console.log(`✓ Monthly Salary (estimated): ₹${data.monthlySalary}`);
    }

    // Extract employee details
    const nameMatch = text.match(/(?:NAME|EMPLOYEE NAME|EMP NAME)[\s:]*([A-Z\s]+)/i);
    if (nameMatch) {
      data.employeeName = nameMatch[1].trim();
    }
  }

  // Extract bank statement data
  if (documentType === 'Bank Statement') {
    // Look for balance
    const balanceKeywords = ['CLOSING BALANCE', 'BALANCE', 'AVAILABLE BALANCE', 'CURRENT BALANCE'];
    let maxBalance = 0;
    
    balanceKeywords.forEach(keyword => {
      const regex = new RegExp(`${keyword}[\\s:]*(?:Rs\\.?|₹|INR)?[\\s]*([\\d,]+(?:\\.\\d{2})?)`, 'gi');
      const matches = text.matchAll(regex);
      for (const match of matches) {
        const cleaned = match[1].replace(/[,\s]/g, '');
        const amount = parseFloat(cleaned);
        if (!isNaN(amount) && amount > maxBalance) {
          maxBalance = amount;
        }
      }
    });
    
    if (maxBalance > 0) {
      data.accountBalance = maxBalance;
      console.log(`✓ Account Balance found: ₹${data.accountBalance}`);
    } else if (data.amounts && data.amounts.length > 0) {
      data.accountBalance = data.amounts[0];
      console.log(`✓ Account Balance (estimated): ₹${data.accountBalance}`);
    }

    // Count transactions
    const debitCount = (text.match(/DEBIT|DR\b/gi) || []).length;
    const creditCount = (text.match(/CREDIT|CR\b/gi) || []).length;
    data.transactionCount = debitCount + creditCount;
    data.debitCount = debitCount;
    data.creditCount = creditCount;
    console.log(`✓ Transactions found: ${data.transactionCount} (${debitCount} debits, ${creditCount} credits)`);

    // Extract account number
    const accountMatch = text.match(/(?:A\/C|ACCOUNT|ACC)[\s#:NO.]*([\d]{9,18})/i);
    if (accountMatch) {
      data.accountNumber = accountMatch[1];
      console.log(`✓ Account Number found: ****${data.accountNumber.slice(-4)}`);
    }
  }

  // Extract dates
  const dateMatches = text.match(/\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}/g);
  if (dateMatches && dateMatches.length > 0) {
    data.dates = dateMatches.slice(0, 5); // Store only first 5 dates
    console.log(`✓ Found ${dateMatches.length} dates`);
  }

  // Extract name from PAN or Aadhaar
  if (documentType === 'PAN' || documentType === 'Aadhaar') {
    const nameMatch = text.match(/(?:NAME|नाम)[\s:]*([A-Z\s]{3,50})/i);
    if (nameMatch) {
      data.name = nameMatch[1].trim();
      console.log(`✓ Name found: ${data.name}`);
    }
  }

  console.log(`Parsing completed. Extracted fields: ${Object.keys(data).join(', ')}`);
  return data;
};

// Main extraction function
exports.extractDocumentData = async (filePath, documentType) => {
  console.log(`\n========================================`);
  console.log(`Starting extraction for: ${documentType}`);
  console.log(`File path: ${filePath}`);
  console.log(`========================================`);
  
  try {
    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (err) {
      throw new Error(`File not found: ${filePath}`);
    }

    const ext = path.extname(filePath).toLowerCase();
    console.log(`File extension: ${ext}`);
    let text = '';

    if (ext === '.pdf') {
      text = await this.extractFromPDF(filePath);
    } else if (['.jpg', '.jpeg', '.png'].includes(ext)) {
      text = await this.extractFromImage(filePath);
    } else {
      throw new Error(`Unsupported file format: ${ext}`);
    }

    if (!text || text.trim().length === 0) {
      throw new Error('No text could be extracted from the document');
    }

    const parsedData = this.parseFinancialData(text, documentType);
    console.log(`✅ Extraction successful for ${documentType}`);
    console.log(`========================================\n`);
    return parsedData;
  } catch (error) {
    console.error(`❌ Document extraction error for ${documentType}:`, error.message);
    console.error('Error stack:', error.stack);
    console.log(`========================================\n`);
    throw error; // Re-throw to be handled by controller
  }
};

// Cleanup function
exports.cleanup = async () => {
  if (worker) {
    await worker.terminate();
    worker = null;
    console.log('Tesseract worker terminated');
  }
};
