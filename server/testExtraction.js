const { extractDocumentData } = require('./utils/ocrExtract');
const path = require('path');

// Test extraction with a sample file
async function testExtraction() {
  console.log('='.repeat(60));
  console.log('Document Extraction Test Script');
  console.log('='.repeat(60));
  
  // Get file path from command line argument
  const filePath = process.argv[2];
  const documentType = process.argv[3] || 'Other';
  
  if (!filePath) {
    console.error('\n❌ Error: Please provide a file path');
    console.log('\nUsage: node testExtraction.js <file-path> [document-type]');
    console.log('\nExample:');
    console.log('  node testExtraction.js uploads/pan-card.jpg "PAN"');
    console.log('  node testExtraction.js uploads/salary-slip.pdf "Salary Slip"');
    console.log('\nDocument Types:');
    console.log('  - PAN');
    console.log('  - Aadhaar');
    console.log('  - Salary Slip');
    console.log('  - Bank Statement');
    console.log('  - Other');
    process.exit(1);
  }
  
  try {
    console.log(`\nTesting extraction for: ${documentType}`);
    console.log(`File: ${filePath}\n`);
    
    const result = await extractDocumentData(filePath, documentType);
    
    console.log('\n' + '='.repeat(60));
    console.log('EXTRACTION RESULTS');
    console.log('='.repeat(60));
    console.log(JSON.stringify(result, null, 2));
    console.log('='.repeat(60));
    
    // Summary
    console.log('\n📊 Summary:');
    const fields = Object.keys(result).filter(k => k !== 'extractedText' && k !== 'documentType');
    console.log(`   Fields extracted: ${fields.length}`);
    console.log(`   Fields: ${fields.join(', ')}`);
    
    if (result.error) {
      console.log(`\n⚠️  Warning: ${result.error}`);
    } else {
      console.log('\n✅ Extraction completed successfully!');
    }
    
  } catch (error) {
    console.error('\n❌ Extraction failed:');
    console.error(`   Error: ${error.message}`);
    console.error(`\n   Stack trace:`);
    console.error(error.stack);
    process.exit(1);
  }
  
  process.exit(0);
}

testExtraction();
