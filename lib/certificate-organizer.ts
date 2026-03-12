import { PDFDocument, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

export async function generateOrganizerCertificatePDF(
  name: string,
  role: string,
  credentialId: string,
  issueDate: string,
  category: 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING' = 'TECHNICAL',
  eventName?: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 landscape
  
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  const { width, height } = page.getSize();
  
  // Category-specific color palettes (same as main certificate)
  const colorPalettes = {
    'TECHNICAL': {
      darkColor: rgb(0.09, 0.35, 0.29),
      accentColor: rgb(0.31, 0.69, 0.62),
      badgeColor: rgb(0.35, 0.73, 0.68),
      goldColor: rgb(0.85, 0.65, 0.13),
    },
    'CULTURAL': {
      darkColor: rgb(0.40, 0.15, 0.15),
      accentColor: rgb(0.72, 0.52, 0.04),
      badgeColor: rgb(0.85, 0.65, 0.20),
      goldColor: rgb(0.90, 0.70, 0.10),
    },
    'SPORTS': {
      darkColor: rgb(0.50, 0.10, 0.10),
      accentColor: rgb(0.78, 0.60, 0.10),
      badgeColor: rgb(0.88, 0.68, 0.15),
      goldColor: rgb(0.92, 0.72, 0.12),
    },
    'MARKETING': {
      darkColor: rgb(0.25, 0.10, 0.35),
      accentColor: rgb(0.75, 0.55, 0.10),
      badgeColor: rgb(0.82, 0.62, 0.18),
      goldColor: rgb(0.88, 0.68, 0.15),
    }
  };
  
  const colors = colorPalettes[category];
  const darkColor = colors.darkColor;
  const accentColor = colors.accentColor;
  const badgeColor = colors.badgeColor;
  const gold = colors.goldColor;
  const lightGray = rgb(0.95, 0.95, 0.95);
  
  // Borders
  page.drawRectangle({
    x: 20,
    y: 20,
    width: width - 40,
    height: height - 40,
    borderColor: darkColor,
    borderWidth: 2,
  });
  
  page.drawRectangle({
    x: 25,
    y: 25,
    width: width - 50,
    height: height - 50,
    borderColor: accentColor,
    borderWidth: 0.5,
  });
  
  // Load logos
  await embedLogos(pdfDoc, page, width, height);
  
  // Header
  const headerY = height - 100;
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
  
  // Subtitle
  const subtitle = 'OF APPRECIATION';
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
  
  // Event badge
  const eventBadgeY = subtitleY - 65;
  const categoryBadgeMap = {
    'TECHNICAL': 'NEXUX TANTRA 2K26',
    'CULTURAL': 'TANTRA 2K26',
    'SPORTS': 'TANTRA 2K26',
    'MARKETING': 'TANTRA 2K26'
  };
  const eventBadgeText = categoryBadgeMap[category];
  const eventBadgeTextSize = 20;
  const textWidth = helveticaBold.widthOfTextAtSize(eventBadgeText, eventBadgeTextSize);
  const eventBadgeWidth = textWidth + 60;
  const eventBadgeX = (width - eventBadgeWidth) / 2;
  const eventBadgeHeight = 40;
  const cornerRadius = 20;
  
  // Draw badge
  page.drawRectangle({
    x: eventBadgeX + cornerRadius,
    y: eventBadgeY,
    width: eventBadgeWidth - (cornerRadius * 2),
    height: eventBadgeHeight,
    color: badgeColor,
  });
  
  page.drawRectangle({
    x: eventBadgeX,
    y: eventBadgeY + cornerRadius,
    width: cornerRadius,
    height: eventBadgeHeight - (cornerRadius * 2),
    color: badgeColor,
  });
  
  page.drawRectangle({
    x: eventBadgeX + eventBadgeWidth - cornerRadius,
    y: eventBadgeY + cornerRadius,
    width: cornerRadius,
    height: eventBadgeHeight - (cornerRadius * 2),
    color: badgeColor,
  });
  
  [
    { x: eventBadgeX + cornerRadius, y: eventBadgeY + cornerRadius },
    { x: eventBadgeX + eventBadgeWidth - cornerRadius, y: eventBadgeY + cornerRadius },
    { x: eventBadgeX + cornerRadius, y: eventBadgeY + eventBadgeHeight - cornerRadius },
    { x: eventBadgeX + eventBadgeWidth - cornerRadius, y: eventBadgeY + eventBadgeHeight - cornerRadius }
  ].forEach(pos => {
    page.drawCircle({
      x: pos.x,
      y: pos.y,
      size: cornerRadius,
      color: badgeColor,
    });
  });
  
  const eventBadgeTextWidth = helveticaBold.widthOfTextAtSize(eventBadgeText, eventBadgeTextSize);
  page.drawText(eventBadgeText, {
    x: width / 2 - eventBadgeTextWidth / 2,
    y: eventBadgeY + 10,
    size: eventBadgeTextSize,
    font: helveticaBold,
    color: rgb(1, 1, 1),
  });
  
  // Presented to text
  const presentedText = 'THIS CERTIFICATE IS PROUDLY PRESENTED TO:';
  const presentedSize = 12;
  const presentedWidth = helvetica.widthOfTextAtSize(presentedText, presentedSize);
  const presentedY = eventBadgeY - 55;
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
  
  // Name
  const nameY = presentedY - 55;
  const nameSize = 34;
  const nameWidth = timesRomanBold.widthOfTextAtSize(name, nameSize);
  const nameX = width / 2 - nameWidth / 2;
  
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
  
  page.drawText(name, {
    x: nameX,
    y: nameY,
    size: nameSize,
    font: timesRomanBold,
    color: darkColor,
  });
  
  // Organizer-specific description
  const descY = nameY - 50;
  const descSize = 14;
  const lineHeight = 20;
  
  const categoryEventMap = {
    'TECHNICAL': 'NEXUX TANTRA 2K26 Tech Event',
    'CULTURAL': 'CULTURAL TANTRA 2K26 Event',
    'SPORTS': 'SPORTS TANTRA 2K26 Event',
    'MARKETING': 'MARKETING TANTRA 2K26 Event'
  };
  
  // Line 1
  const line1Part1 = `In recognition of outstanding contribution as `;
  const line1Part2 = ` in successfully`;
  const line1Part1Width = timesRoman.widthOfTextAtSize(line1Part1, descSize);
  const roleWidth = timesRomanBold.widthOfTextAtSize(role, descSize);
  const line1Part2Width = timesRoman.widthOfTextAtSize(line1Part2, descSize);
  const line1TotalWidth = line1Part1Width + roleWidth + line1Part2Width;
  const line1StartX = width / 2 - line1TotalWidth / 2;
  
  page.drawText(line1Part1, {
    x: line1StartX,
    y: descY,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  page.drawText(role, {
    x: line1StartX + line1Part1Width,
    y: descY,
    size: descSize,
    font: timesRomanBold,
    color: accentColor,
  });
  
  page.drawText(line1Part2, {
    x: line1StartX + line1Part1Width + roleWidth,
    y: descY,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  // Line 2 - Always include category event, add custom event name if provided
  if (eventName) {
    // Custom event name provided - highlight both custom event and category event
    const line2Part1 = `organizing the `;
    const customEventName = eventName;
    const line2Part2 = ` event under the `;
    const categoryEvent = categoryEventMap[category];
    const line2Part3 = `, held by the Department`;
    
    // Calculate widths for positioning
    const line2Part1Width = timesRoman.widthOfTextAtSize(line2Part1, descSize);
    const customEventWidth = timesRomanBold.widthOfTextAtSize(customEventName, descSize);
    const line2Part2Width = timesRoman.widthOfTextAtSize(line2Part2, descSize);
    const categoryEventWidth = timesRomanBold.widthOfTextAtSize(categoryEvent, descSize);
    const line2Part3Width = timesRoman.widthOfTextAtSize(line2Part3, descSize);
    const line2TotalWidth = line2Part1Width + customEventWidth + line2Part2Width + categoryEventWidth + line2Part3Width;
    const line2StartX = width / 2 - line2TotalWidth / 2;
    
    // Draw line 2 with both events highlighted
    page.drawText(line2Part1, {
      x: line2StartX,
      y: descY - lineHeight,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
    
    page.drawText(customEventName, {
      x: line2StartX + line2Part1Width,
      y: descY - lineHeight,
      size: descSize,
      font: timesRomanBold,
      color: accentColor,
    });
    
    page.drawText(line2Part2, {
      x: line2StartX + line2Part1Width + customEventWidth,
      y: descY - lineHeight,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
    
    page.drawText(categoryEvent, {
      x: line2StartX + line2Part1Width + customEventWidth + line2Part2Width,
      y: descY - lineHeight,
      size: descSize,
      font: timesRomanBold,
      color: accentColor,
    });
    
    page.drawText(line2Part3, {
      x: line2StartX + line2Part1Width + customEventWidth + line2Part2Width + categoryEventWidth,
      y: descY - lineHeight,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
  } else {
    // Default category event only
    const line2Part1 = `organizing the `;
    const line2Highlight = categoryEventMap[category];
    const line2Part2 = `, held by the Department`;
    const line2Part1Width = timesRoman.widthOfTextAtSize(line2Part1, descSize);
    const line2HighlightWidth = timesRomanBold.widthOfTextAtSize(line2Highlight, descSize);
    const line2Part2Width = timesRoman.widthOfTextAtSize(line2Part2, descSize);
    const line2TotalWidth = line2Part1Width + line2HighlightWidth + line2Part2Width;
    const line2StartX = width / 2 - line2TotalWidth / 2;
    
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
      color: accentColor,
    });
    
    page.drawText(line2Part2, {
      x: line2StartX + line2Part1Width + line2HighlightWidth,
      y: descY - lineHeight,
      size: descSize,
      font: timesRoman,
      color: rgb(0.2, 0.2, 0.2),
    });
  }
  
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
  
  // Signature
  const sigY = 110;
  const sigLineWidth = 220;
  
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

async function embedLogos(pdfDoc: PDFDocument, page: PDFPage, width: number, height: number) {
  try {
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
