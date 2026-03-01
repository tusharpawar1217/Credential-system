import { PDFDocument, rgb, StandardFonts, PDFPage } from 'pdf-lib';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';

export async function generateCertificatePDF(
  name: string,
  eventName: string,
  grade: string,
  credentialId: string,
  issueDate: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([842, 595]); // A4 landscape
  
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  const { width, height } = page.getSize();
  
  // Professional color palette
  const darkGreen = rgb(0.09, 0.35, 0.29); // #17594A
  const tealGreen = rgb(0.31, 0.69, 0.62); // #4FB09E
  const gold = rgb(0.85, 0.65, 0.13); // #D9A621
  const lightGray = rgb(0.95, 0.95, 0.95);
  
  // Clean professional border
  page.drawRectangle({
    x: 20,
    y: 20,
    width: width - 40,
    height: height - 40,
    borderColor: darkGreen,
    borderWidth: 2,
  });
  
  // Inner accent line
  page.drawRectangle({
    x: 25,
    y: 25,
    width: width - 50,
    height: height - 50,
    borderColor: tealGreen,
    borderWidth: 0.5,
  });
  
  // Subtle corner accents
  drawCornerAccents(page, width, height, tealGreen, gold);
  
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
    color: darkGreen,
  });
  
  // Subtitle "OF APPRECIATION" - directly below title
  const subtitle = 'OF APPRECIATION';
  const subtitleSize = 24;
  const subtitleWidth = timesRoman.widthOfTextAtSize(subtitle, subtitleSize);
  const subtitleY = headerY - 40;
  page.drawText(subtitle, {
    x: width / 2 - subtitleWidth / 2,
    y: subtitleY,
    size: subtitleSize,
    font: timesRoman,
    color: tealGreen,
  });
  
  // Event badge "NEXUX TANTRA 2K26" - below subtitle
  const eventBadgeY = subtitleY - 50;
  const eventBadgeText = 'NEXUX TANTRA 2K26';
  const eventBadgeWidth = Math.min(eventBadgeText.length * 12 + 80, 400);
  const eventBadgeX = (width - eventBadgeWidth) / 2;
  const eventBadgeHeight = 45;
  
  // Badge background
  page.drawRectangle({
    x: eventBadgeX,
    y: eventBadgeY,
    width: eventBadgeWidth,
    height: eventBadgeHeight,
    color: rgb(0.35, 0.73, 0.68),
  });
  
  // Badge border
  page.drawRectangle({
    x: eventBadgeX,
    y: eventBadgeY,
    width: eventBadgeWidth,
    height: eventBadgeHeight,
    borderColor: rgb(0.25, 0.60, 0.55),
    borderWidth: 2,
  });
  
  // Event badge text
  const eventBadgeTextSize = 20;
  const eventBadgeTextWidth = helveticaBold.widthOfTextAtSize(eventBadgeText, eventBadgeTextSize);
  page.drawText(eventBadgeText, {
    x: width / 2 - eventBadgeTextWidth / 2,
    y: eventBadgeY + 13,
    size: eventBadgeTextSize,
    font: helveticaBold,
    color: rgb(1, 1, 1),
  });
  
  // "THIS CERTIFICATE IS PROUDLY PRESENTED TO:"
  const presentedText = 'THIS CERTIFICATE IS PROUDLY PRESENTED TO:';
  const presentedSize = 13;
  const presentedWidth = helveticaBold.widthOfTextAtSize(presentedText, presentedSize);
  const presentedY = eventBadgeY - 60;
  page.drawText(presentedText, {
    x: width / 2 - presentedWidth / 2,
    y: presentedY,
    size: presentedSize,
    font: helveticaBold,
    color: rgb(0.3, 0.3, 0.3),
  });
  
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
    color: darkGreen,
  });
  
  // Name text
  page.drawText(name, {
    x: nameX,
    y: nameY,
    size: nameSize,
    font: timesRomanBold,
    color: darkGreen,
  });
  
  // Achievement description - dynamic event name as category
  const descY = nameY - 50;
  const descSize = 14;
  const lineHeight = 20;
  
  // Line 1: Use eventName as the category - with bold dynamic fields
  const line1Part1 = 'Who has secured the ';
  const line1Part2 = grade; // BOLD
  const line1Part3 = ' prize in the ';
  const line1Part4 = eventName; // BOLD
  const line1Part5 = ' category';
  
  // Calculate positions for mixed fonts
  let currentX = width / 2;
  const part1Width = timesRoman.widthOfTextAtSize(line1Part1, descSize);
  const part2Width = timesRomanBold.widthOfTextAtSize(line1Part2, descSize);
  const part3Width = timesRoman.widthOfTextAtSize(line1Part3, descSize);
  const part4Width = timesRomanBold.widthOfTextAtSize(line1Part4, descSize);
  const part5Width = timesRoman.widthOfTextAtSize(line1Part5, descSize);
  const totalWidth = part1Width + part2Width + part3Width + part4Width + part5Width;
  
  currentX = width / 2 - totalWidth / 2;
  
  // Draw line 1 with mixed fonts
  page.drawText(line1Part1, {
    x: currentX,
    y: descY,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  currentX += part1Width;
  
  page.drawText(line1Part2, {
    x: currentX,
    y: descY,
    size: descSize,
    font: timesRomanBold,
    color: rgb(0.1, 0.1, 0.1),
  });
  currentX += part2Width;
  
  page.drawText(line1Part3, {
    x: currentX,
    y: descY,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  currentX += part3Width;
  
  page.drawText(line1Part4, {
    x: currentX,
    y: descY,
    size: descSize,
    font: timesRomanBold,
    color: rgb(0.1, 0.1, 0.1),
  });
  currentX += part4Width;
  
  page.drawText(line1Part5, {
    x: currentX,
    y: descY,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  // Line 2: Fixed "NEXUX TANTRA 2K26 Tech Event"
  const line2 = `at the 'NEXUX TANTRA 2K26 Tech Event', organized by the Department`;
  const line2Width = timesRoman.widthOfTextAtSize(line2, descSize);
  page.drawText(line2, {
    x: width / 2 - line2Width / 2,
    y: descY - lineHeight,
    size: descSize,
    font: timesRoman,
    color: rgb(0.2, 0.2, 0.2),
  });
  
  // Line 3
  const line3 = 'of Technology, Savitribai Phule Pune University, Pune."';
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
  
  // Signature section
  const sigY = 140;
  const sigLineWidth = 220;
  
  page.drawLine({
    start: { x: width / 2 - sigLineWidth / 2, y: sigY },
    end: { x: width / 2 + sigLineWidth / 2, y: sigY },
    thickness: 1.5,
    color: darkGreen,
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
    color: darkGreen,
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
    borderColor: tealGreen,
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
    color: darkGreen,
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
    borderColor: darkGreen,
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
  
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://credential-system.vercel.app'}/verify/${credentialId}`;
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
