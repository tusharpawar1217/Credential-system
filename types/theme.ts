/**
 * Certificate Theme Types
 */

export type FontFamily = 'TimesRoman' | 'Helvetica' | 'Courier';
export type BorderStyle = 'solid' | 'double' | 'decorative' | 'none';
export type BadgeStyle = 'rounded' | 'rectangular' | 'none';
export type LayoutType = 'landscape' | 'portrait';
export type CertificateType = 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT';
export type CategoryType = 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING';
export type TemplateCategory = 'professional' | 'academic' | 'modern' | 'classic';

export interface ThemeColors {
  primaryColor: string;      // Main color (hex)
  accentColor: string;        // Secondary color (hex)
  textColor: string;          // Main text color (hex)
  backgroundColor: string;    // Background color (hex)
  borderColor: string;        // Border color (hex)
}

export interface ThemeFonts {
  titleFont: FontFamily;
  bodyFont: FontFamily;
  titleSize: number;
  bodySize: number;
}

export interface ThemeBorder {
  style: BorderStyle;
  width: number;
  color: string;
}

export interface ThemeBadge {
  style: BadgeStyle;
  color: string;
}

export interface CategoryColorOverride {
  primaryColor: string;
  accentColor: string;
}

export interface CategoryColors {
  TECHNICAL?: CategoryColorOverride;
  CULTURAL?: CategoryColorOverride;
  SPORTS?: CategoryColorOverride;
  MARKETING?: CategoryColorOverride;
}

export interface CertificateTheme {
  _id?: string;
  themeId: string;
  name: string;
  description?: string;
  
  // Ownership
  institutionId?: string;     // null = global/demo theme
  isPublic: boolean;          // Can other institutions use it?
  isDefault: boolean;         // Default for the institution
  
  // Visual Design
  layout: LayoutType;
  colors: ThemeColors;
  fonts: ThemeFonts;
  border: ThemeBorder;
  cornerAccents: boolean;
  badge: ThemeBadge;
  
  // Certificate Type Support
  supportedTypes: CertificateType[];
  
  // Category Customization
  categoryColors?: CategoryColors;
  
  // Preview
  previewUrl?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface DemoTemplate {
  _id?: string;
  templateId: string;
  name: string;
  description: string;
  category: TemplateCategory;
  
  // Associated Theme
  themeId: string;
  theme?: CertificateTheme;
  
  // Preview
  previewUrl: string;
  thumbnailUrl: string;
  
  // Sample Data
  sampleCertificate: {
    name: string;
    eventName: string;
    grade: string;
    institutionName: string;
  };
  
  // Usage Stats
  timesUsed: number;
  rating?: number;
  
  // Status
  isActive: boolean;
  featured: boolean;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface ThemeFormData {
  name: string;
  description?: string;
  isPublic?: boolean;
  isDefault?: boolean;
  layout?: LayoutType;
  colors: Partial<ThemeColors>;
  fonts: Partial<ThemeFonts>;
  border: Partial<ThemeBorder>;
  badge: Partial<ThemeBadge>;
  cornerAccents?: boolean;
  supportedTypes?: CertificateType[];
  categoryColors?: Partial<CategoryColors>;
}

// Predefined color schemes
export const PREDEFINED_COLOR_SCHEMES: Record<string, ThemeColors> = {
  classic_green: {
    primaryColor: '#17594A',
    accentColor: '#4FB09E',
    textColor: '#333333',
    backgroundColor: '#FFFFFF',
    borderColor: '#17594A',
  },
  royal_blue: {
    primaryColor: '#1E3A8A',
    accentColor: '#3B82F6',
    textColor: '#1F2937',
    backgroundColor: '#FFFFFF',
    borderColor: '#1E3A8A',
  },
  elegant_burgundy: {
    primaryColor: '#7C2D12',
    accentColor: '#DC2626',
    textColor: '#1F2937',
    backgroundColor: '#FEFCE8',
    borderColor: '#7C2D12',
  },
  modern_purple: {
    primaryColor: '#6B21A8',
    accentColor: '#A855F7',
    textColor: '#1F2937',
    backgroundColor: '#FFFFFF',
    borderColor: '#6B21A8',
  },
  corporate_navy: {
    primaryColor: '#0F172A',
    accentColor: '#475569',
    textColor: '#1E293B',
    backgroundColor: '#F8FAFC',
    borderColor: '#0F172A',
  },
  warm_gold: {
    primaryColor: '#78350F',
    accentColor: '#F59E0B',
    textColor: '#1F2937',
    backgroundColor: '#FFFBEB',
    borderColor: '#78350F',
  },
};

// Default theme values
export const DEFAULT_THEME_VALUES: Partial<CertificateTheme> = {
  layout: 'landscape',
  colors: PREDEFINED_COLOR_SCHEMES.classic_green,
  fonts: {
    titleFont: 'TimesRoman',
    bodyFont: 'TimesRoman',
    titleSize: 58,
    bodySize: 14,
  },
  border: {
    style: 'double',
    width: 2,
    color: '#17594A',
  },
  cornerAccents: true,
  badge: {
    style: 'rounded',
    color: '#4FB09E',
  },
  supportedTypes: ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
  isPublic: false,
  isDefault: false,
};
