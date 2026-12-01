import { rgb } from 'pdf-lib';
import type { CertificateTheme, ThemeColors } from '@/types/theme';

/**
 * Convert hex color to RGB values for pdf-lib
 */
export function hexToRgb(hex: string) {
  // Remove # if present
  hex = hex.replace('#', '');
  
  // Parse hex values
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  
  return rgb(r, g, b);
}

/**
 * Get theme colors with category override
 */
export function getThemeColors(
  theme: CertificateTheme,
  category: 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'
) {
  // Check if there's a category-specific override
  const categoryOverride = theme.categoryColors?.[category];
  
  if (categoryOverride) {
    return {
      primaryColor: hexToRgb(categoryOverride.primaryColor),
      accentColor: hexToRgb(categoryOverride.accentColor),
    };
  }
  
  // Return default theme colors
  return {
    primaryColor: hexToRgb(theme.colors.primaryColor),
    accentColor: hexToRgb(theme.colors.accentColor),
  };
}

/**
 * Get all theme colors as RGB
 */
export function getThemeColorsRgb(colors: ThemeColors) {
  return {
    primary: hexToRgb(colors.primaryColor),
    accent: hexToRgb(colors.accentColor),
    text: hexToRgb(colors.textColor),
    background: hexToRgb(colors.backgroundColor),
    border: hexToRgb(colors.borderColor),
  };
}

/**
 * Validate hex color format
 */
export function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}

/**
 * Get contrasting text color (black or white) for a background color
 */
export function getContrastColor(hexColor: string): string {
  // Remove # if present
  hexColor = hexColor.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(hexColor.substring(0, 2), 16);
  const g = parseInt(hexColor.substring(2, 4), 16);
  const b = parseInt(hexColor.substring(4, 6), 16);
  
  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  // Return black for light backgrounds, white for dark
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
}

/**
 * Lighten a hex color by a percentage
 */
export function lightenColor(hexColor: string, percent: number): string {
  hexColor = hexColor.replace('#', '');
  
  const r = parseInt(hexColor.substring(0, 2), 16);
  const g = parseInt(hexColor.substring(2, 4), 16);
  const b = parseInt(hexColor.substring(4, 6), 16);
  
  const newR = Math.min(255, Math.floor(r + (255 - r) * (percent / 100)));
  const newG = Math.min(255, Math.floor(g + (255 - g) * (percent / 100)));
  const newB = Math.min(255, Math.floor(b + (255 - b) * (percent / 100)));
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

/**
 * Darken a hex color by a percentage
 */
export function darkenColor(hexColor: string, percent: number): string {
  hexColor = hexColor.replace('#', '');
  
  const r = parseInt(hexColor.substring(0, 2), 16);
  const g = parseInt(hexColor.substring(2, 4), 16);
  const b = parseInt(hexColor.substring(4, 6), 16);
  
  const newR = Math.max(0, Math.floor(r * (1 - percent / 100)));
  const newG = Math.max(0, Math.floor(g * (1 - percent / 100)));
  const newB = Math.max(0, Math.floor(b * (1 - percent / 100)));
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

/**
 * Merge theme with institution branding
 */
export function mergeThemeWithBranding(
  theme: CertificateTheme,
  institutionBranding?: {
    primaryColor?: string;
    accentColor?: string;
    signature?: string;
    signatoryName?: string;
    signatoryTitle?: string;
  }
): CertificateTheme {
  if (!institutionBranding) return theme;
  
  return {
    ...theme,
    colors: {
      ...theme.colors,
      primaryColor: institutionBranding.primaryColor || theme.colors.primaryColor,
      accentColor: institutionBranding.accentColor || theme.colors.accentColor,
    },
  };
}

/**
 * Get default theme for institution
 */
export async function getInstitutionDefaultTheme(
  db: any,
  institutionId: string
): Promise<CertificateTheme | null> {
  const defaultTheme = await db.collection('certificate_themes').findOne({
    institutionId,
    isDefault: true,
  });
  
  return defaultTheme;
}

/**
 * Validate theme data
 */
export function validateThemeData(theme: Partial<CertificateTheme>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!theme.name || theme.name.trim().length === 0) {
    errors.push('Theme name is required');
  }
  
  if (theme.colors) {
    if (theme.colors.primaryColor && !isValidHexColor(theme.colors.primaryColor)) {
      errors.push('Invalid primary color format');
    }
    if (theme.colors.accentColor && !isValidHexColor(theme.colors.accentColor)) {
      errors.push('Invalid accent color format');
    }
    if (theme.colors.textColor && !isValidHexColor(theme.colors.textColor)) {
      errors.push('Invalid text color format');
    }
    if (theme.colors.backgroundColor && !isValidHexColor(theme.colors.backgroundColor)) {
      errors.push('Invalid background color format');
    }
    if (theme.colors.borderColor && !isValidHexColor(theme.colors.borderColor)) {
      errors.push('Invalid border color format');
    }
  }
  
  if (theme.fonts) {
    if (theme.fonts.titleSize && (theme.fonts.titleSize < 20 || theme.fonts.titleSize > 100)) {
      errors.push('Title font size must be between 20 and 100');
    }
    if (theme.fonts.bodySize && (theme.fonts.bodySize < 8 || theme.fonts.bodySize > 30)) {
      errors.push('Body font size must be between 8 and 30');
    }
  }
  
  if (theme.border) {
    if (theme.border.width && (theme.border.width < 0 || theme.border.width > 10)) {
      errors.push('Border width must be between 0 and 10');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
