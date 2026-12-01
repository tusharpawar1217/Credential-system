import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import QRCode from 'qrcode';
import type { CertificateTheme } from '@/types/theme';
import { hexToRgb, getThemeColors } from './theme-utils';

interface InstitutionBranding {
  primaryLogo?: string;      // URL or base64
  secondaryLogo?: string;    // URL or base64
  signature?: string;        // URL or base64
  signatoryName?: string;
  signatoryTitle?: string;
  institutionDisplayName?: string;
}

interface CertificateData {
  name: string;
  eventName: string;
  grade: string;
  credentialId: string;
  issueDate: string;
  certificateType: 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT';
  category: 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING';
  isOrganizer?: boolean;
  organizerRole?: string;
}

/**
 * Generate certificate PDF with theme support
 */
export async function generateThemedCertificatePDF(
  certificateData: CertificateData,
  theme: CertificateTheme,
  institutionBranding: InstitutionBranding
): Promise<Buffer> {
  const {
    name,
    eventName,
    grade,
    credentialId,
    issueDate,
    certificateType,
    category,
    isOrganizer = false,
    organizerRole,
  } = certificateData;

  const pdfDoc = await PDFDocument.create();
  
  // Use theme layout (landscape or portrait)
  const pageSize = theme.layout === 'portrait' 
    ? [595, 842]  // A4 portrait
    : [842, 595]; // A4 landscape
  
  const page = pdfDoc.addPage(pageSize as [number, number]);
  const { width, height } = page.getSize();
  
  // Load fonts
  const fonts = await loadFonts(pdfDoc, theme);
  
  // Get theme colors (with category override if applicable)
  const themeColors = getThemeColors(theme, category);
  const primaryColor = themeColors.primaryColor;
  const accentColor = themeColors.accentColor;
  const textColor = hexToRgb(theme.colors.textColor);
  const borderColor = hexToRgb(theme.border.color);
  
  // Draw border
  drawBorder(page, width, height, theme, borderColor, accentColor);
  
  // Draw corner accents if enabled
  if (theme.cornerAccents) {
    drawCornerAccents(page, width, height, accentColor, primaryColor);
  }
  
  // Load and embed institution logos
  await embedInstitutionLogos(
    pdfDoc,
    page,
    width,
    height,
    institutionBranding
  );
  
  // Header section
  const headerY = height - 100;
  
  // Draw title "CERTIFICATE"
  const certTitle = 'CERTIFICATE';
  const certTitleSize = theme.fonts.titleSize;
  const certTitleWidth = fonts.titleFont.widthOfTextAtSize(certTitle, certTitleSize);
  page.drawText(certTitle, {
    x: width / 2 - certTitleWidth / 2,
    y: headerY,
    size: certTitleSize,
    font: fonts.titleFont,
    color: primaryColor,
  });
  
  // Subtitle "OF APPRECIATION" etc.
  const subtitle = `OF ${certificateType}`;
  const subtitleSize = theme.fonts.bodySize + 10;
  const subtitleWidth = fonts.bodyFont.widthOfTextAtSize(subtitle, subtitleSize);
  const subtitleY = headerY - 40;
  page.drawText(subtitle, {
    x: width / 2 - subtitleWidth / 2,
    y: subtitleY,
    size: subtitleSize,
    font: fonts.bodyFont,
    color: accentColor,
  });
  
  // Event badge
  const eventBadgeY = subtitleY - 65;
  drawEventBadge(
    page,
    width,
    eventBadgeY,
    eventName,
    category,
    theme,
    fonts.bodyBoldFont,
    accentColor
  );
  
  // "THIS CERTIFICATE IS PROUDLY PRESENTED TO:"
  const presentedText = 'THIS CERTIFICATE IS PROUDLY PRESENTED TO:';
  const presentedSize = theme.fonts.bodySize - 2;
  const presentedY = eventBadgeY - 55;
  drawSpacedText(
    page,
    presentedText,
    width / 2,
    presentedY,
    presentedSize,
    fonts.bodyFont,
    textColor,
    1.5
  );
  
  // Recipient name section
  const nameY = presentedY - 55;
  const nameSize = theme.fonts.titleSize - 24;
  const nameWidth = fonts.titleFont.widthOfTextAtSize(name, nameSize);
  const nameX = width / 2 - nameWidth / 2;
  
  // Draw name underline
  page.drawLine({
    start: { x: nameX - 30, y: nameY - 8 },
    end: { x: nameX + nameWidth + 30, y: nameY - 8 },
    thickness: 3,
    color: accentColor,
  });
  
  page.drawLine({
    start: { x: nameX - 30, y: nameY - 12 },
    end: { x: nameX + nameWidth + 30, y: nameY - 12 },
    thickness: 0.5,
    color: primaryColor,
  });
  
  // Name text
  page.drawText(name, {
    x: nameX,
    y: nameY,
    size: nameSize,
    font: fonts.titleFont,
    color: primaryColor,
  });
  
  // Achievement description
  const descY = nameY - 50;
  const descSize = theme.fonts.bodySize;
  const lineHeight = 20;
  
  drawCertificateDescription(
    page,
    width,
    descY,
    lineHeight,
    descSize,
    certificateType,
    grade,
    eventName,
    category,
    institutionBranding.institutionDisplayName || 'Department of Technology, Savitribai Phule Pune University, Pune',
    fonts,
    textColor,
    accentColor
  );
  
  // Date
  const dateY = descY - 70;
  const dateText = `Date: ${issueDate}`;
  const dateWidth = fonts.bodyFont.widthOfTextAtSize(dateText, theme.fonts.bodySize);
  page.drawText(dateText, {
    x: width / 2 - dateWidth / 2,
    y: dateY,
    size: theme.fonts.bodySize,
    font: fonts.bodyFont,
    color: textColor,
  });
  
  // Signature section
  const sigY = 110;
  await drawSignatureSection(
    page,
    pdfDoc,
    width,
    sigY,
    institutionBranding,
    fonts,
    primaryColor,
    accentColor,
    textColor
  );
  
  // Credential ID box
  drawCredentialBox(
    page,
    40,
    40,
    200,
    45,
    credentialId,
    fonts,
    primaryColor,
    accentColor,
    textColor
  );
  
  // QR Code
  await drawQRCode(
    page,
    pdfDoc,
    width - 125,
    40,
    85,
    credentialId,
    primaryColor,
    accentColor,
    fonts.bodyFont
  );
  
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

/**
 * Load fonts based on theme configuration
 */
async function loadFonts(pdfDoc: PDFDocument, theme: CertificateTheme) {
  const fontMap = {
    TimesRoman: StandardFonts.TimesRoman,
    Helvetica: StandardFonts.Helvetica,
    Courier: StandardFonts.Courier,
  };
  
  const titleFont = await pdfDoc.embedFont(fontMap[theme.fonts.titleFont]);
  const bodyFont = await pdfDoc.embedFont(fontMap[theme.fonts.bodyFont]);
  const titleBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const bodyBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  return {
    titleFont,
    bodyFont,
    titleBoldFont,
    bodyBoldFont,
  };
}

/**
 * Draw border based on theme style
 */
function drawBorder(
  page: PDFPage,
  width: number,
  height: number,
  theme: CertificateTheme,
  borderColor: any,
  accentColor: any
) {
  const margin = 20;
  
  if (theme.border.style === 'none') return;
  
  // Outer border
  page.drawRectangle({
    x: margin,
    y: margin,
    width: width - margin * 2,
    height: height - margin * 2,
    borderColor: borderColor,
    borderWidth: theme.border.width,
  });
  
  // Double border style
  if (theme.border.style === 'double') {
    page.drawRectangle({
      x: margin + 5,
      y: margin + 5,
      width: width - margin * 2 - 10,
      height: height - margin * 2 - 10,
      borderColor: accentColor,
      borderWidth: 0.5,
    });
  }
  
  // Decorative border style
  if (theme.border.style === 'decorative') {
    page.drawRectangle({
      x: margin + 3,
      y: margin + 3,
      width: width - margin * 2 - 6,
      height: height - margin * 2 - 6,
      borderColor: accentColor,
      borderWidth: 1,
    });
  }
}

/**
 * Draw corner accents
 */
function drawCornerAccents(
  page: PDFPage,
  width: number,
  height: number,
  accentColor: any,
  primaryColor: any
) {
  const cornerSize = 30;
  const offset = 30;
  
  const corners = [
    { x: offset, y: height - offset },              // Top-left
    { x: width - offset, y: height - offset },      // Top-right
    { x: offset, y: offset },                       // Bottom-left
    { x: width - offset, y: offset },               // Bottom-right
  ];
  
  corners.forEach((corner, index) => {
    const isTop = index < 2;
    const isLeft = index % 2 === 0;
    
    // Horizontal line
    page.drawLine({
      start: { 
        x: isLeft ? corner.x : corner.x - cornerSize,
        y: corner.y 
      },
      end: { 
        x: isLeft ? corner.x + cornerSize : corner.x,
        y: corner.y 
      },
      thickness: 2,
      color: accentColor,
    });
    
    // Vertical line
    page.drawLine({
      start: { 
        x: corner.x,
        y: isTop ? corner.y : corner.y + cornerSize
      },
      end: { 
        x: corner.x,
        y: isTop ? corner.y - cornerSize : corner.y
      },
      thickness: 2,
      color: accentColor,
    });
    
    // Dot at corner
    page.drawCircle({
      x: corner.x,
      y: corner.y,
      size: 3,
      color: primaryColor,
    });
  });
}

/**
 * Draw event badge
 */
function drawEventBadge(
  page: PDFPage,
  width: number,
  badgeY: number,
  eventName: string,
  category: string,
  theme: CertificateTheme,
  font: PDFFont,
  badgeColor: any
) {
  if (theme.badge.style === 'none') return;
  
  const categoryBadgeMap: Record<string, string> = {
    TECHNICAL: 'NEXUX TANTRA 2K26',
    CULTURAL: 'TANTRA 2K26',
    SPORTS: 'TANTRA 2K26',
    MARKETING: 'TANTRA 2K26',
  };
  
  const badgeText = categoryBadgeMap[category] || eventName;
  const badgeTextSize = 20;
  const textWidth = font.widthOfTextAtSize(badgeText, badgeTextSize);
  const badgeWidth = textWidth + 60;
  const badgeX = (width - badgeWidth) / 2;
  const badgeHeight = 40;
  
  const themeColorBadge = hexToRgb(theme.badge.color);
  
  if (theme.badge.style === 'rounded') {
    const cornerRadius = 20;
    
    // Draw rounded rectangle using multiple shapes
    page.drawRectangle({
      x: badgeX + cornerRadius,
      y: badgeY,
      width: badgeWidth - cornerRadius * 2,
      height: badgeHeight,
      color: themeColorBadge,
    });
    
    // Sides
    page.drawRectangle({
      x: badgeX,
      y: badgeY + cornerRadius,
      width: cornerRadius,
      height: badgeHeight - cornerRadius * 2,
      color: themeColorBadge,
    });
    
    page.drawRectangle({
      x: badgeX + badgeWidth - cornerRadius,
      y: badgeY + cornerRadius,
      width: cornerRadius,
      height: badgeHeight - cornerRadius * 2,
      color: themeColorBadge,
    });
    
    // Corners
    const cornerPositions = [
      { x: badgeX + cornerRadius, y: badgeY + cornerRadius },
      { x: badgeX + badgeWidth - cornerRadius, y: badgeY + cornerRadius },
      { x: badgeX + cornerRadius, y: badgeY + badgeHeight - cornerRadius },
      { x: badgeX + badgeWidth - cornerRadius, y: badgeY + badgeHeight - cornerRadius },
    ];
    
    cornerPositions.forEach(pos => {
      page.drawCircle({
        x: pos.x,
        y: pos.y,
        size: cornerRadius,
        color: themeColorBadge,
      });
    });
  } else {
    // Rectangular badge
    page.drawRectangle({
      x: badgeX,
      y: badgeY,
      width: badgeWidth,
      height: badgeHeight,
      color: themeColorBadge,
    });
  }
  
  // Badge text
  const badgeTextWidth = font.widthOfTextAtSize(badgeText, badgeTextSize);
  page.drawText(badgeText, {
    x: width / 2 - badgeTextWidth / 2,
    y: badgeY + 10,
    size: badgeTextSize,
    font: font,
    color: rgb(1, 1, 1),
  });
}

/**
 * Draw text with letter spacing
 */
function drawSpacedText(
  page: PDFPage,
  text: string,
  centerX: number,
  y: number,
  size: number,
  font: PDFFont,
  color: any,
  spacing: number
) {
  const totalWidth = font.widthOfTextAtSize(text, size) + (text.length - 1) * spacing;
  let currentX = centerX - totalWidth / 2;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    page.drawText(char, {
      x: currentX,
      y: y,
      size: size,
      font: font,
      color: color,
    });
    currentX += font.widthOfTextAtSize(char, size) + spacing;
  }
}

/**
 * Draw certificate description
 */
function drawCertificateDescription(
  page: PDFPage,
  width: number,
  startY: number,
  lineHeight: number,
  size: number,
  certificateType: string,
  grade: string,
  eventName: string,
  category: string,
  institutionName: string,
  fonts: any,
  textColor: any,
  highlightColor: any
) {
  // Build description based on certificate type
  let line1Part1: string, line1Part2: string, line1Part3: string;
  
  if (certificateType === 'PARTICIPATION') {
    line1Part1 = 'Who has participated in the ';
    line1Part2 = '';
    line1Part3 = ' category';
  } else {
    line1Part1 = 'Who has secured the ';
    line1Part2 = ' prize in the ';
    line1Part3 = ' category';
  }
  
  // Calculate widths
  const line1Part1Width = fonts.bodyFont.widthOfTextAtSize(line1Part1, size);
  let line1TotalWidth: number;
  
  if (certificateType === 'PARTICIPATION') {
    const eventNameWidth = fonts.titleFont.widthOfTextAtSize(eventName, size);
    const line1Part3Width = fonts.bodyFont.widthOfTextAtSize(line1Part3, size);
    line1TotalWidth = line1Part1Width + eventNameWidth + line1Part3Width;
    
    const line1StartX = width / 2 - line1TotalWidth / 2;
    
    page.drawText(line1Part1, {
      x: line1StartX,
      y: startY,
      size: size,
      font: fonts.bodyFont,
      color: textColor,
    });
    
    page.drawText(eventName, {
      x: line1StartX + line1Part1Width,
      y: startY,
      size: size,
      font: fonts.titleFont,
      color: highlightColor,
    });
    
    page.drawText(line1Part3, {
      x: line1StartX + line1Part1Width + eventNameWidth,
      y: startY,
      size: size,
      font: fonts.bodyFont,
      color: textColor,
    });
  } else {
    const gradeWidth = fonts.titleFont.widthOfTextAtSize(grade, size);
    const line1Part2Width = fonts.bodyFont.widthOfTextAtSize(line1Part2, size);
    const eventNameWidth = fonts.titleFont.widthOfTextAtSize(eventName, size);
    const line1Part3Width = fonts.bodyFont.widthOfTextAtSize(line1Part3, size);
    line1TotalWidth = line1Part1Width + gradeWidth + line1Part2Width + eventNameWidth + line1Part3Width;
    
    const line1StartX = width / 2 - line1TotalWidth / 2;
    
    page.drawText(line1Part1, { x: line1StartX, y: startY, size: size, font: fonts.bodyFont, color: textColor });
    page.drawText(grade, { x: line1StartX + line1Part1Width, y: startY, size: size, font: fonts.titleFont, color: highlightColor });
    page.drawText(line1Part2, { x: line1StartX + line1Part1Width + gradeWidth, y: startY, size: size, font: fonts.bodyFont, color: textColor });
    page.drawText(eventName, { x: line1StartX + line1Part1Width + gradeWidth + line1Part2Width, y: startY, size: size, font: fonts.titleFont, color: highlightColor });
    page.drawText(line1Part3, { x: line1StartX + line1Part1Width + gradeWidth + line1Part2Width + eventNameWidth, y: startY, size: size, font: fonts.bodyFont, color: textColor });
  }
  
  // Line 2
  const line2 = `at the '${eventName}', organized by the ${institutionName}.`;
  const line2Width = fonts.bodyFont.widthOfTextAtSize(line2, size);
  page.drawText(line2, {
    x: width / 2 - line2Width / 2,
    y: startY - lineHeight,
    size: size,
    font: fonts.bodyFont,
    color: textColor,
  });
}

/**
 * Load image from URL or base64
 */
async function loadImageFromSource(pdfDoc: PDFDocument, imageSource: string) {
  try {
    if (imageSource.startsWith('data:')) {
      // Base64 image
      const base64Data = imageSource.split(',')[1];
      const imageBytes = Buffer.from(base64Data, 'base64');
      
      if (imageSource.includes('image/png')) {
        return await pdfDoc.embedPng(imageBytes);
      } else {
        return await pdfDoc.embedJpg(imageBytes);
      }
    } else {
      // URL or file path - would need to fetch
      // For now, return null
      return null;
    }
  } catch (error) {
    console.error('Error loading image:', error);
    return null;
  }
}

/**
 * Embed institution logos
 */
async function embedInstitutionLogos(
  pdfDoc: PDFDocument,
  page: PDFPage,
  width: number,
  height: number,
  branding: InstitutionBranding
) {
  const maxHeight = 70;
  
  // Primary logo (left)
  if (branding.primaryLogo) {
    const logo = await loadImageFromSource(pdfDoc, branding.primaryLogo);
    if (logo) {
      const dims = logo.scale(1);
      const scale = maxHeight / dims.height;
      const scaledWidth = dims.width * scale;
      const scaledHeight = dims.height * scale;
      
      page.drawImage(logo, {
        x: 55,
        y: height - 110,
        width: scaledWidth,
        height: scaledHeight,
      });
    }
  }
  
  // Secondary logo (right)
  if (branding.secondaryLogo) {
    const logo = await loadImageFromSource(pdfDoc, branding.secondaryLogo);
    if (logo) {
      const dims = logo.scale(1);
      const scale = maxHeight / dims.height;
      const scaledWidth = dims.width * scale;
      const scaledHeight = dims.height * scale;
      
      page.drawImage(logo, {
        x: width - 55 - scaledWidth,
        y: height - 110,
        width: scaledWidth,
        height: scaledHeight,
      });
    }
  }
}

/**
 * Draw signature section
 */
async function drawSignatureSection(
  page: PDFPage,
  pdfDoc: PDFDocument,
  width: number,
  sigY: number,
  branding: InstitutionBranding,
  fonts: any,
  primaryColor: any,
  accentColor: any,
  textColor: any
) {
  const sigLineWidth = 220;
  
  // Draw signature image if available
  if (branding.signature) {
    const signature = await loadImageFromSource(pdfDoc, branding.signature);
    if (signature) {
      const dims = signature.scale(1);
      const maxHeight = 40;
      const scale = maxHeight / dims.height;
      const scaledWidth = dims.width * scale;
      const scaledHeight = dims.height * scale;
      
      page.drawImage(signature, {
        x: width / 2 - scaledWidth / 2,
        y: sigY + 5,
        width: scaledWidth,
        height: scaledHeight,
      });
    }
  }
  
  // Signature line
  page.drawLine({
    start: { x: width / 2 - sigLineWidth / 2, y: sigY },
    end: { x: width / 2 + sigLineWidth / 2, y: sigY },
    thickness: 1.5,
    color: primaryColor,
  });
  
  // Dots at ends
  page.drawCircle({ x: width / 2 - sigLineWidth / 2, y: sigY, size: 2.5, color: accentColor });
  page.drawCircle({ x: width / 2 + sigLineWidth / 2, y: sigY, size: 2.5, color: accentColor });
  
  // Signatory name
  const signatoryName = branding.signatoryName || 'DR. ADITYA ABHYANKAR';
  const nameWidth = fonts.bodyBoldFont.widthOfTextAtSize(signatoryName, 13);
  page.drawText(signatoryName, {
    x: width / 2 - nameWidth / 2,
    y: sigY - 22,
    size: 13,
    font: fonts.bodyBoldFont,
    color: primaryColor,
  });
  
  // Signatory title
  const signatoryTitle = branding.signatoryTitle || 'HEAD OF DEPARTMENT';
  const titleWidth = fonts.bodyFont.widthOfTextAtSize(signatoryTitle, 10);
  page.drawText(signatoryTitle, {
    x: width / 2 - titleWidth / 2,
    y: sigY - 37,
    size: 10,
    font: fonts.bodyFont,
    color: textColor,
  });
}

/**
 * Draw credential ID box
 */
function drawCredentialBox(
  page: PDFPage,
  x: number,
  y: number,
  boxWidth: number,
  boxHeight: number,
  credentialId: string,
  fonts: any,
  primaryColor: any,
  accentColor: any,
  textColor: any
) {
  const lightGray = rgb(0.95, 0.95, 0.95);
  
  page.drawRectangle({
    x: x,
    y: y,
    width: boxWidth,
    height: boxHeight,
    color: lightGray,
    borderColor: accentColor,
    borderWidth: 1,
  });
  
  page.drawRectangle({
    x: x,
    y: y,
    width: 4,
    height: boxHeight,
    color: accentColor,
  });
  
  page.drawText('Credential ID:', {
    x: x + 12,
    y: y + 28,
    size: 8,
    font: fonts.bodyFont,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  page.drawText(credentialId, {
    x: x + 12,
    y: y + 14,
    size: 11,
    font: fonts.bodyBoldFont,
    color: primaryColor,
  });
}

/**
 * Draw QR code
 */
async function drawQRCode(
  page: PDFPage,
  pdfDoc: PDFDocument,
  x: number,
  y: number,
  qrSize: number,
  credentialId: string,
  primaryColor: any,
  accentColor: any,
  font: PDFFont
) {
  // QR border
  page.drawRectangle({
    x: x - 4,
    y: y - 4,
    width: qrSize + 8,
    height: qrSize + 8,
    borderColor: primaryColor,
    borderWidth: 2,
  });
  
  page.drawRectangle({
    x: x - 2,
    y: y - 2,
    width: qrSize + 4,
    height: qrSize + 4,
    borderColor: accentColor,
    borderWidth: 0.5,
  });
  
  // Generate QR code
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${credentialId}`;
  const qrCodeDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: qrSize * 3,
    margin: 1,
    color: { dark: '#000000', light: '#FFFFFF' },
  });
  
  const qrCodeImage = await pdfDoc.embedPng(qrCodeDataUrl);
  page.drawImage(qrCodeImage, {
    x: x,
    y: y,
    width: qrSize,
    height: qrSize,
  });
  
  // "Scan to Verify" text
  const scanText = 'Scan to Verify';
  const scanWidth = font.widthOfTextAtSize(scanText, 8);
  page.drawText(scanText, {
    x: x + qrSize / 2 - scanWidth / 2,
    y: y - 15,
    size: 8,
    font: font,
    color: rgb(0.4, 0.4, 0.4),
  });
}
