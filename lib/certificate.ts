import { PDFDocument, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

export async function generateCertificatePDF(
  name: string,
  eventName: string,
  grade: string,
  credentialId: string,
  issueDate: string,
  certificateType: 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT' = 'APPRECIATION',
  category: 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING' = 'TECHNICAL',
  isOrganizer: boolean = false,
  organizerRole?: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 landscape
  
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  const { width, height } = page.getSize();
  
  // Category-specific color palettes
  const colorPalettes = {
    'TECHNICAL': {
      darkColor: rgb(0.09, 0.35, 0.29),      // Dark Green #17594A (keep original)
      accentColor: rgb(0.31, 0.69, 0.62),    // Teal Green #4FB09E
      badgeColor: rgb(0.35, 0.73, 0.68),     // Teal for badge
      goldColor: rgb(0.85, 0.65, 0.13),      // Gold #D9A621
    },
    'CULTURAL': {
      darkColor: rgb(0.40, 0.15, 0.15),      // Dark Maroon/Brown #662626
      accentColor: rgb(0.72, 0.52, 0.04),    // Dark Gold #B8850A
      badgeColor: rgb(0.85, 0.65, 0.20),     // Light Gold badge
      goldColor: rgb(0.90, 0.70, 0.10),      // Bright Gold #E6B319
    },
    'SPORTS': {
      darkColor: rgb(0.50, 0.10, 0.10),      // Deep Red/Maroon #801919
      accentColor: rgb(0.78, 0.60, 0.10),    // Gold #C79919
      badgeColor: rgb(0.88, 0.68, 0.15),     // Bright Gold badge
      goldColor: rgb(0.92, 0.72, 0.12),      // Shiny Gold #EBB81E
    },
    'MARKETING': {
      darkColor: rgb(0.25, 0.10, 0.35),      // Deep Purple/Burgundy #401059
      accentColor: rgb(0.75, 0.55, 0.10),    // Gold #BF8C19
      badgeColor: rgb(0.82, 0.62, 0.18),     // Golden badge
      goldColor: rgb(0.88, 0.68, 0.15),      // Bright Gold #E0AD26
    }
  };
  
  const colors = colorPalettes[category];
  const darkColor = colors.darkColor;
  const accentColor = colors.accentColor;
  const badgeColor = colors.badgeColor;
  const gold = colors.goldColor;
  
  // Professional color palette (kept for reference)
  const lightGray = rgb(0.95, 0.95, 0.95);
  
  // Clean professional border
  page.drawRectangle({
    x: 20,
    y: 20,
    width: width - 40,
    height: height - 40,
    borderColor: darkColor,
    borderWidth: 2,
  });
  
  // Inner accent line
  page.drawRectangle({
    x: 25,
    y: 25,
    width: width - 50,
    height: height - 50,
    borderColor: accentColor,
    borderWidth: 0.5,
  });
  
  // Subtle corner accents
  drawCornerAccents(page, width, height, accentColor, gold);
  
  // Load and embed logos
  await embedLogos(pdfDoc, page, width, height);
  
  // Header section
  const headerY = height - 100;
  
  // Title "CERTIFICATE"
  const certTitle = 'CERTIFICATE';
  const certTitleSize = 58;
  const certTitleWidth = timesRomanBold.widthOfTextAtSize(certTitle, certTitleSize);
  page.drawText(certTitle, {
    x: width / 2 - certTitleWidth / 2,
    y: headerY,
    size: certTitleSize,
    font: timesRomanBold,
    color: darkColor,
  });
  
  // Subtitle "OF APPRECIATION" or "OF PARTICIPATION" - directly below title
  const subtitle = `OF ${certificateType}`;
  const subtitleSize = 24;
  const subtitleWidth = timesRoman.widthOfTextAtSize(subtitle, subtitleSize);
  const subtitleY = headerY - 40;
  page.drawText(subtitle, {
    x: width / 2 - subtitleWidth / 2,
    y: subtitleY,
    size: subtitleSize,
    font: timesRoman,
    color: accentColor,
  });
  
  // Event badge - below subtitle with more spacing
  const eventBadgeY = subtitleY - 65; // Increased spacing from 50 to 65
  // Dynamic badge text based on category
  const categoryBadgeMap = {
    'TECHNICAL': 'NEXUX TANTRA 2K26',
    'CULTURAL': 'TANTRA 2K26',
    'SPORTS': 'TANTRA 2K26',
    'MARKETING': 'TANTRA 2K26'  // Removed MARKETING prefix
  };
  const eventBadgeText = categoryBadgeMap[category];
  const eventBadgeTextSize = 20;
  
  // Calculate badge width based on text size with minimal padding
  const textWidth = helveticaBold.widthOfTextAtSize(eventBadgeText, eventBadgeTextSize);
  const eventBadgeWidth = textWidth + 60; // Reduced padding from 80 to 60
  const eventBadgeX = (width - eventBadgeWidth) / 2;
  const eventBadgeHeight = 40; // Reduced from 45 to 40
  const cornerRadius = 20; // Adjusted corner radius
  
  // Draw rounded badge using multiple shapes
  // Main body
  page.drawRectangle({
    x: eventBadgeX + cornerRadius,
    y: eventBadgeY,
    width: eventBadgeWidth - (cornerRadius * 2),
    height: eventBadgeHeight,
    color: badgeColor,
  });
  
  // Left side
  page.drawRectangle({
    x: eventBadgeX,
    y: eventBadgeY + cornerRadius,
    width: cornerRadius,
    height: eventBadgeHeight - (cornerRadius * 2),
    color: badgeColor,
  });
  
  // Right side
  page.drawRectangle({
    x: eventBadgeX + eventBadgeWidth - cornerRadius,
    y: eventBadgeY + cornerRadius,
    width: cornerRadius,
    height: eventBadgeHeight - (cornerRadius * 2),
    color: badgeColor,
  });
  
  // Corners (circles)
  page.drawCircle({
    x: eventBadgeX + cornerRadius,
    y: eventBadgeY + cornerRadius,
    size: cornerRadius,
    color: badgeColor,
  });
  
  page.drawCircle({
    x: eventBadgeX + eventBadgeWidth - cornerRadius,
    y: eventBadgeY + cornerRadius,
    size: cornerRadius,
    color: badgeColor,
  });
  
  page.drawCircle({
    x: eventBadgeX + cornerRadius,
    y: eventBadgeY + eventBadgeHeight - cornerRadius,
    size: cornerRadius,
    color: badgeColor,
  });
  
  page.drawCircle({
    x: eventBadgeX + eventBadgeWidth - cornerRadius,
    y: eventBadgeY + eventBadgeHeight - cornerRadius,
    size: cornerRadius,
    color: badgeColor,
  });
  
  // Event badge text
  const eventBadgeTextWidth = helveticaBold.widthOfTextAtSize(eventBadgeText, eventBadgeTextSize);
  page.drawText(eventBadgeText, {
    x: width / 2 - eventBadgeTextWidth / 2,
    y: eventBadgeY + 10, // Adjusted for smaller badge height
    size: eventBadgeTextSize,
    font: helveticaBold,
    color: rgb(1, 1, 1),
  });
  
  // "THIS CERTIFICATE IS PROUDLY PRESENTED TO:" - adjusted position with better styling
  const presentedText = 'THIS CERTIFICATE IS PROUDLY PRESENTED TO:';
  const presentedSize = 12;
  const presentedWidth = helvetica.widthOfTextAtSize(presentedText, presentedSize);
  const presentedY = eventBadgeY - 55; // Adjusted spacing
  
  // Letter spacing effect - draw each character with spacing
  const letterSpacing = 1.5;
  let currentX = width / 2 - (presentedWidth + (presentedText.length - 1) * letterSpacing) / 2;
  
  for (let i = 0; i < presentedText.length; i++) {
    const char = presentedText[i];
    page.drawText(char, {
      x: currentX,
      y: presentedY,
      size: presentedSize,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    });
    currentX += helvetica.widthOfTextAtSize(char, presentedSize) + letterSpacing;
  }
  
  // Recipient name section
  const nameY = presentedY - 55;
  const nameSize = 34;
  const nameWidth = timesRomanBold.widthOfTextAtSize(name, nameSize);
  const nameX = width / 2 - nameWidth / 2;
  
  // Elegant underline
  page.drawLine({
    start: { x: nameX - 30, y: nameY - 8 },
    end: { x: nameX + nameWidth + 30, y: nameY - 8 },
    thickness: 3,
    color: gold,
  });
  
  page.drawLine({
    start: { x: nameX - 30, y: nameY - 12 },
    end: { x: nameX + nameWidth + 30, y: nameY - 12 },
    thickness: 0.5,
    color: darkColor,
  });
  
  // Name text
  page.drawText(name, {
    x: nameX,
    y: nameY,
    size: nameSize,
    font: timesRomanBold,
    color: darkColor,
  });
  
  // Achievement description - dynamic event name as category
  const descY = nameY - 50;
  const descSize = 14;
  const lineHeight = 20;
  
  // Different content based on certificate type
  let line1Part1, line1Part2, line1Part3;
  
  if (certificateType === 'PARTICIPATION') {
    // For participation certificates: "Who has participated in the [eventName] category"
    line1Part1 = `Who has participated in the `;
    line1Part2 = ` category`;
    line1Part3 = ``;
  } else {
    // For appreciation/achievement certificates: "Who has secured the [grade] prize in the [eventName] category"
    line1Part1 = `Who has secured the `;
    line1Part2 = ` prize in the `;
    line1Part3 = ` category`;
  }
  
  // Calculate widths for positioning
  const line1Part1Width = timesRoman.widthOfTextAtSize(line1Part1, descSize);
  let gradeWidth = 0;
  let line1Part2Width = 0;
  let eventNameWidth = 0;
  let line1Part3Width = 0;
  let line1TotalWidth = 0;
  
  if (certificateType === 'PARTICIPATION') {
    // For participation: only eventName is highlighted
    eventNameWidth = timesRomanBold.widthOfTextAtSize(eventName, descSize);
    line1Part2Width = timesRoman.widthOfTextAtSize(line1Part2, descSize);
    line1TotalWidth = line1Part1Width + eventNameWidth + line1Part2Width;
  } else {
    // For appreciation/achievement: both grade and eventName are highlighted
    gradeWidth = timesRomanBold.widthOfTextAtSize(grade, descSize);
    line1Part2Width = timesRoman.widthOfTextAtSize(line1Part2, descSize);
    eventNameWidth = timesRomanBold.widthOfTextAtSize(eventName, descSize);
    line1Part3Width = timesRoman.widthOfTextAtSize(line1Part3, descSize);
    line1TotalWidth = line1Part1Width + gradeWidth + line1Part2Width + eventNameWidth + line1Part3Width;
  }
  
  const line1StartX = width / 2 - line1TotalWidth / 2;
  
  // Draw line 1 with highlighted admin inputs
  page.drawText(line1Part1, {
    x: line1StartX,
    y: descY,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  if (certificateType === 'PARTICIPATION') {
    // For participation: highlight eventName only
    page.drawText(eventName, {
      x: line1StartX + line1Part1Width,
      y: descY,
      size: descSize,
      font: timesRomanBold,
      color: accentColor, // Highlighted event name
    });
    
    page.drawText(line1Part2, {
      x: line1StartX + line1Part1Width + eventNameWidth,
      y: descY,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
  } else {
    // For appreciation/achievement: highlight both grade and eventName
    page.drawText(grade, {
      x: line1StartX + line1Part1Width,
      y: descY,
      size: descSize,
      font: timesRomanBold,
      color: accentColor, // Highlighted grade
    });
    
    page.drawText(line1Part2, {
      x: line1StartX + line1Part1Width + gradeWidth,
      y: descY,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
    
    page.drawText(eventName, {
      x: line1StartX + line1Part1Width + gradeWidth + line1Part2Width,
      y: descY,
      size: descSize,
      font: timesRomanBold,
      color: accentColor, // Highlighted event name
    });
    
    page.drawText(line1Part3, {
      x: line1StartX + line1Part1Width + gradeWidth + line1Part2Width + eventNameWidth,
      y: descY,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
  }
  
  // Line 2: Highlight event with category-specific text
  const categoryEventMap = {
    'TECHNICAL': 'NEXUX TANTRA 2K26 Tech Event',
    'CULTURAL': 'CULTURAL TANTRA 2K26 Event',
    'SPORTS': 'SPORTS TANTRA 2K26 Event',
    'MARKETING': 'TANTRA 2K26 Event'
  };
  const line2Part1 = `at the `;
  const line2Highlight = categoryEventMap[category];
  const line2Part2 = `', organized by the Department`;
  
  // Calculate widths for positioning
  const line2Part1Width = timesRoman.widthOfTextAtSize(line2Part1, descSize);
  const line2HighlightWidth = timesRomanBold.widthOfTextAtSize(line2Highlight, descSize);
  const line2Part2Width = timesRoman.widthOfTextAtSize(line2Part2, descSize);
  const line2TotalWidth = line2Part1Width + line2HighlightWidth + line2Part2Width;
  
  const line2StartX = width / 2 - line2TotalWidth / 2;
  
  // Draw line 2 with highlighted event name
  page.drawText(line2Part1, {
    x: line2StartX,
    y: descY - lineHeight,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  page.drawText(line2Highlight, {
    x: line2StartX + line2Part1Width,
    y: descY - lineHeight,
    size: descSize,
    font: timesRomanBold,
    color: accentColor, // Highlighted in accent color
  });
  
  page.drawText(line2Part2, {
    x: line2StartX + line2Part1Width + line2HighlightWidth,
    y: descY - lineHeight,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  // Line 3
  const line3 = 'of Technology, Savitribai Phule Pune University, Pune.';
  const line3Width = timesRoman.widthOfTextAtSize(line3, descSize);
  page.drawText(line3, {
    x: width / 2 - line3Width / 2,
    y: descY - (lineHeight * 2),
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  // Date
  const dateY = descY - 70;
  const dateText = `Date: ${issueDate}`;
  const dateWidth = timesRoman.widthOfTextAtSize(dateText, 12);
  page.drawText(dateText, {
    x: width / 2 - dateWidth / 2,
    y: dateY,
    size: 12,
    font: timesRoman,
    color: rgb(0.4, 0.4, 0.4),
  });
  
  // Signature section - moved down to avoid overlap with date
  const sigY = 110;
  const sigLineWidth = 220;
  
  // Add HOD signature image above the line
  try {
    const signaturePath = path.join(process.cwd(), 'public', 'hod-signature.png');
    if (fs.existsSync(signaturePath)) {
      const signatureBytes = fs.readFileSync(signaturePath);
      const signatureImage = await pdfDoc.embedPng(signatureBytes);
      
      const signatureDims = signatureImage.scale(1);
      const maxSignatureHeight = 40;
      const signatureScale = maxSignatureHeight / signatureDims.height;
      const scaledSignatureWidth = signatureDims.width * signatureScale;
      const scaledSignatureHeight = signatureDims.height * signatureScale;
      
      // Position signature above the line, centered - blends with certificate background
      page.drawImage(signatureImage, {
        x: width / 2 - scaledSignatureWidth / 2,
        y: sigY + 5,
        width: scaledSignatureWidth,
        height: scaledSignatureHeight,
      });
    }
  } catch (error) {
    console.log('Signature image not found, skipping...');
  }
  
  page.drawLine({
    start: { x: width / 2 - sigLineWidth / 2, y: sigY },
    end: { x: width / 2 + sigLineWidth / 2, y: sigY },
    thickness: 1.5,
    color: darkColor,
  });
  
  page.drawCircle({
    x: width / 2 - sigLineWidth / 2,
    y: sigY,
    size: 2.5,
    color: gold,
  });
  
  page.drawCircle({
    x: width / 2 + sigLineWidth / 2,
    y: sigY,
    size: 2.5,
    color: gold,
  });
  
  const hodName = 'DR. ADITYA ABHYANKAR';
  const hodNameWidth = helveticaBold.widthOfTextAtSize(hodName, 13);
  page.drawText(hodName, {
    x: width / 2 - hodNameWidth / 2,
    y: sigY - 22,
    size: 13,
    font: helveticaBold,
    color: darkColor,
  });
  
  const hodTitle = 'HEAD OF DEPARTMENT';
  const hodTitleWidth = helvetica.widthOfTextAtSize(hodTitle, 10);
  page.drawText(hodTitle, {
    x: width / 2 - hodTitleWidth / 2,
    y: sigY - 37,
    size: 10,
    font: helvetica,
    color: rgb(0.4, 0.4, 0.4),
  });
  
  // Credential ID box
  const credBoxX = 40;
  const credBoxY = 40;
  const credBoxWidth = 200;
  const credBoxHeight = 45;
  
  page.drawRectangle({
    x: credBoxX,
    y: credBoxY,
    width: credBoxWidth,
    height: credBoxHeight,
    color: lightGray,
    borderColor: accentColor,
    borderWidth: 1,
  });
  
  page.drawRectangle({
    x: credBoxX,
    y: credBoxY,
    width: 4,
    height: credBoxHeight,
    color: gold,
  });
  
  page.drawText('Credential ID:', {
    x: credBoxX + 12,
    y: credBoxY + 28,
    size: 8,
    font: helvetica,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  page.drawText(credentialId, {
    x: credBoxX + 12,
    y: credBoxY + 14,
    size: 11,
    font: helveticaBold,
    color: darkColor,
  });
  
  // QR Code
  const qrX = width - 125;
  const qrY = 40;
  const qrSize = 85;
  
  page.drawRectangle({
    x: qrX - 4,
    y: qrY - 4,
    width: qrSize + 8,
    height: qrSize + 8,
    borderColor: darkColor,
    borderWidth: 2,
  });
  
  page.drawRectangle({
    x: qrX - 2,
    y: qrY - 2,
    width: qrSize + 4,
    height: qrSize + 4,
    borderColor: gold,
    borderWidth: 0.5,
  });
  
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${credentialId}`;
  const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, { 
    width: qrSize * 3,
    margin: 1,
    color: {
      dark: '#17594A',
      light: '#FFFFFF'
    }
  });
  const qrCodeImage = await pdfDoc.embedPng(qrCodeDataUrl);
  
  page.drawImage(qrCodeImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });
  
  const scanText = 'Scan to Verify';
  const scanWidth = helvetica.widthOfTextAtSize(scanText, 8);
  page.drawText(scanText, {
    x: qrX + (qrSize / 2) - (scanWidth / 2),
    y: qrY - 15,
    size: 8,
    font: helvetica,
    color: rgb(0.4, 0.4, 0.4),
  });
  
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

function drawCornerAccents(
  page: PDFPage,
  width: number,
  height: number,
  tealGreen: any,
  gold: any
) {
  const cornerSize = 30;
  const offset = 30;
  
  // Top-left
  page.drawLine({
    start: { x: offset, y: height - offset },
    end: { x: offset + cornerSize, y: height - offset },
    thickness: 2,
    color: tealGreen,
  });
  page.drawLine({
    start: { x: offset, y: height - offset },
    end: { x: offset, y: height - offset - cornerSize },
    thickness: 2,
    color: tealGreen,
  });
  
  // Top-right
  page.drawLine({
    start: { x: width - offset, y: height - offset },
    end: { x: width - offset - cornerSize, y: height - offset },
    thickness: 2,
    color: tealGreen,
  });
  page.drawLine({
    start: { x: width - offset, y: height - offset },
    end: { x: width - offset, y: height - offset - cornerSize },
    thickness: 2,
    color: tealGreen,
  });
  
  // Bottom-left
  page.drawLine({
    start: { x: offset, y: offset },
    end: { x: offset + cornerSize, y: offset },
    thickness: 2,
    color: tealGreen,
  });
  page.drawLine({
    start: { x: offset, y: offset },
    end: { x: offset, y: offset + cornerSize },
    thickness: 2,
    color: tealGreen,
  });
  
  // Bottom-right
  page.drawLine({
    start: { x: width - offset, y: offset },
    end: { x: width - offset - cornerSize, y: offset },
    thickness: 2,
    color: tealGreen,
  });
  page.drawLine({
    start: { x: width - offset, y: offset },
    end: { x: width - offset, y: offset + cornerSize },
    thickness: 2,
    color: tealGreen,
  });
  
  // Gold dots
  const dotPositions = [
    { x: offset, y: height - offset },
    { x: width - offset, y: height - offset },
    { x: offset, y: offset },
    { x: width - offset, y: offset },
  ];
  
  dotPositions.forEach(pos => {
    page.drawCircle({
      x: pos.x,
      y: pos.y,
      size: 3,
      color: gold,
    });
  });
}

async function embedLogos(pdfDoc: PDFDocument, page: PDFPage, width: number, height: number) {
  try {
    // SPPU logo (left)
    const sppuLogoPath = path.join(process.cwd(), 'public', 'sppu-logo.png');
    if (fs.existsSync(sppuLogoPath)) {
      const sppuLogoBytes = fs.readFileSync(sppuLogoPath);
      const sppuLogo = await pdfDoc.embedPng(sppuLogoBytes);
      
      const sppuDims = sppuLogo.scale(1);
      const maxHeight = 70;
      const scale = maxHeight / sppuDims.height;
      const scaledWidth = sppuDims.width * scale;
      const scaledHeight = sppuDims.height * scale;
      
      page.drawImage(sppuLogo, {
        x: 55,
        y: height - 110,
        width: scaledWidth,
        height: scaledHeight,
      });
    }
    
    // DOT logo (right)
    const dotLogoPath = path.join(process.cwd(), 'public', 'dot-logo.png');
    if (fs.existsSync(dotLogoPath)) {
      const dotLogoBytes = fs.readFileSync(dotLogoPath);
      const dotLogo = await pdfDoc.embedPng(dotLogoBytes);
      
      const dotDims = dotLogo.scale(1);
      const maxHeight = 70;
      const scale = maxHeight / dotDims.height;
      const scaledWidth = dotDims.width * scale;
      const scaledHeight = dotDims.height * scale;
      
      page.drawImage(dotLogo, {
        x: width - 55 - scaledWidth,
        y: height - 110,
        width: scaledWidth,
        height: scaledHeight,
      });
    }
  } catch (error) {
    console.log('Logo embedding error:', error);
  }
}
