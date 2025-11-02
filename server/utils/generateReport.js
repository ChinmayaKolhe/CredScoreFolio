const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

exports.generateCreditReport = async (userData, scoreData, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const stream = fs.createWriteStream(outputPath);

      doc.pipe(stream);

      // Header
      doc.fontSize(24)
         .fillColor('#1e40af')
         .text('CREDIT SCORE REPORT', { align: 'center' })
         .moveDown();

      doc.fontSize(10)
         .fillColor('#666666')
         .text(`Report Generated: ${new Date().toLocaleDateString()}`, { align: 'center' })
         .moveDown(2);

      // User Information
      doc.fontSize(16)
         .fillColor('#000000')
         .text('Personal Information', { underline: true })
         .moveDown(0.5);

      doc.fontSize(11)
         .fillColor('#333333')
         .text(`Name: ${userData.name}`)
         .text(`Email: ${userData.email}`)
         .text(`Report Date: ${new Date().toLocaleDateString()}`)
         .moveDown(2);

      // Credit Score Section
      doc.fontSize(16)
         .fillColor('#000000')
         .text('Credit Score', { underline: true })
         .moveDown(0.5);

      // Score box
      const scoreColor = scoreData.score >= 750 ? '#10b981' : 
                        scoreData.score >= 650 ? '#f59e0b' : '#ef4444';
      
      doc.fontSize(48)
         .fillColor(scoreColor)
         .text(scoreData.score, { align: 'center' })
         .fontSize(12)
         .fillColor('#666666')
         .text('Out of 850', { align: 'center' })
         .moveDown(1);

      // Score Rating
      let rating = 'Poor';
      if (scoreData.score >= 750) rating = 'Excellent';
      else if (scoreData.score >= 700) rating = 'Good';
      else if (scoreData.score >= 650) rating = 'Fair';

      doc.fontSize(14)
         .fillColor('#000000')
         .text(`Rating: ${rating}`, { align: 'center' })
         .moveDown(2);

      // Score Factors
      doc.fontSize(16)
         .fillColor('#000000')
         .text('Score Factors', { underline: true })
         .moveDown(0.5);

      const factors = scoreData.factors;
      doc.fontSize(11)
         .fillColor('#333333');

      Object.entries(factors).forEach(([key, value]) => {
        const factorName = key.replace(/([A-Z])/g, ' $1').trim();
        const capitalizedName = factorName.charAt(0).toUpperCase() + factorName.slice(1);
        
        doc.text(`${capitalizedName}: ${value.score}/100 (Weight: ${value.weight}%)`, {
          continued: false
        });
        
        // Draw progress bar
        const barWidth = 200;
        const barHeight = 10;
        const currentX = doc.x;
        const currentY = doc.y;
        
        // Background bar
        doc.rect(currentX, currentY, barWidth, barHeight)
           .fillColor('#e5e7eb')
           .fill();
        
        // Progress bar
        const progressWidth = (value.score / 100) * barWidth;
        doc.rect(currentX, currentY, progressWidth, barHeight)
           .fillColor(scoreColor)
           .fill();
        
        doc.fillColor('#333333')
           .moveDown(1);
      });

      doc.moveDown(1);

      // Financial Summary
      doc.fontSize(16)
         .fillColor('#000000')
         .text('Financial Summary', { underline: true })
         .moveDown(0.5);

      const financial = scoreData.financialData;
      doc.fontSize(11)
         .fillColor('#333333')
         .text(`Monthly Income: ₹${financial.monthlyIncome.toLocaleString('en-IN')}`)
         .text(`Existing EMIs: ₹${financial.existingEMIs.toLocaleString('en-IN')}`)
         .text(`Total Debt: ₹${financial.totalDebt.toLocaleString('en-IN')}`)
         .text(`Credit Limit: ₹${financial.creditLimit.toLocaleString('en-IN')}`)
         .text(`Credit Used: ₹${financial.creditUsed.toLocaleString('en-IN')}`)
         .text(`Missed Payments: ${financial.missedPayments}`)
         .text(`Account Age: ${financial.accountAge} months`)
         .moveDown(2);

      // Recommendations
      if (scoreData.recommendations && scoreData.recommendations.length > 0) {
        doc.addPage();
        
        doc.fontSize(16)
           .fillColor('#000000')
           .text('Recommendations for Improvement', { underline: true })
           .moveDown(0.5);

        scoreData.recommendations.forEach((rec, index) => {
          const impactColor = rec.impact === 'high' ? '#ef4444' :
                             rec.impact === 'medium' ? '#f59e0b' : '#10b981';
          
          doc.fontSize(12)
             .fillColor('#000000')
             .text(`${index + 1}. ${rec.category}`, { continued: false })
             .fontSize(10)
             .fillColor('#666666')
             .text(`   ${rec.suggestion}`)
             .fillColor(impactColor)
             .text(`   Impact: ${rec.impact.toUpperCase()}`)
             .fillColor('#333333')
             .moveDown(0.5);
        });
      }

      // Footer
      doc.fontSize(8)
         .fillColor('#999999')
         .text('This report is generated by CredScoreFolio and is for informational purposes only.', 
               50, doc.page.height - 50, { align: 'center' });

      doc.end();

      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (error) => {
        reject(error);
      });

    } catch (error) {
      reject(error);
    }
  });
};
