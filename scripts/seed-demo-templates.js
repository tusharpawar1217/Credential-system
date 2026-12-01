/**
 * Seed Demo Templates Script
 * 
 * Creates demo certificate themes and templates that new institutions can use
 * as starting points for their own certificates.
 * 
 * Usage: node scripts/seed-demo-templates.js
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'dot-certificates';

// Demo themes to create
const demoThemes = [
  {
    themeId: 'theme_classic_professional',
    name: 'Classic Professional',
    description: 'Traditional professional certificate with elegant typography',
    institutionId: null, // Global theme
    isPublic: true,
    isDefault: false,
    layout: 'landscape',
    colors: {
      primaryColor: '#1E3A8A',
      accentColor: '#3B82F6',
      textColor: '#1F2937',
      backgroundColor: '#FFFFFF',
      borderColor: '#1E3A8A',
    },
    fonts: {
      titleFont: 'TimesRoman',
      bodyFont: 'TimesRoman',
      titleSize: 58,
      bodySize: 14,
    },
    border: {
      style: 'double',
      width: 2,
      color: '#1E3A8A',
    },
    cornerAccents: true,
    badge: {
      style: 'rounded',
      color: '#3B82F6',
    },
    supportedTypes: ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
    categoryColors: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    themeId: 'theme_modern_minimal',
    name: 'Modern Minimal',
    description: 'Clean and contemporary design with minimal elements',
    institutionId: null,
    isPublic: true,
    isDefault: false,
    layout: 'landscape',
    colors: {
      primaryColor: '#0F172A',
      accentColor: '#38BDF8',
      textColor: '#1E293B',
      backgroundColor: '#FFFFFF',
      borderColor: '#475569',
    },
    fonts: {
      titleFont: 'Helvetica',
      bodyFont: 'Helvetica',
      titleSize: 52,
      bodySize: 13,
    },
    border: {
      style: 'solid',
      width: 1,
      color: '#475569',
    },
    cornerAccents: false,
    badge: {
      style: 'rectangular',
      color: '#38BDF8',
    },
    supportedTypes: ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
    categoryColors: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    themeId: 'theme_elegant_gold',
    name: 'Elegant Gold',
    description: 'Luxurious design with gold accents and warm tones',
    institutionId: null,
    isPublic: true,
    isDefault: false,
    layout: 'landscape',
    colors: {
      primaryColor: '#78350F',
      accentColor: '#F59E0B',
      textColor: '#1F2937',
      backgroundColor: '#FFFBEB',
      borderColor: '#92400E',
    },
    fonts: {
      titleFont: 'TimesRoman',
      bodyFont: 'TimesRoman',
      titleSize: 60,
      bodySize: 14,
    },
    border: {
      style: 'decorative',
      width: 2,
      color: '#92400E',
    },
    cornerAccents: true,
    badge: {
      style: 'rounded',
      color: '#FBBF24',
    },
    supportedTypes: ['APPRECIATION', 'ACHIEVEMENT'],
    categoryColors: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    themeId: 'theme_academic_burgundy',
    name: 'Academic Burgundy',
    description: 'Traditional academic style with burgundy and cream',
    institutionId: null,
    isPublic: true,
    isDefault: false,
    layout: 'landscape',
    colors: {
      primaryColor: '#7C2D12',
      accentColor: '#DC2626',
      textColor: '#1F2937',
      backgroundColor: '#FEF3C7',
      borderColor: '#7C2D12',
    },
    fonts: {
      titleFont: 'TimesRoman',
      bodyFont: 'TimesRoman',
      titleSize: 58,
      bodySize: 14,
    },
    border: {
      style: 'double',
      width: 2.5,
      color: '#7C2D12',
    },
    cornerAccents: true,
    badge: {
      style: 'rounded',
      color: '#EF4444',
    },
    supportedTypes: ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
    categoryColors: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    themeId: 'theme_tech_cyan',
    name: 'Tech Cyan',
    description: 'Modern tech-focused design with cyan highlights',
    institutionId: null,
    isPublic: true,
    isDefault: false,
    layout: 'landscape',
    colors: {
      primaryColor: '#164E63',
      accentColor: '#06B6D4',
      textColor: '#0F172A',
      backgroundColor: '#FFFFFF',
      borderColor: '#0E7490',
    },
    fonts: {
      titleFont: 'Helvetica',
      bodyFont: 'Helvetica',
      titleSize: 54,
      bodySize: 13,
    },
    border: {
      style: 'solid',
      width: 2,
      color: '#0E7490',
    },
    cornerAccents: true,
    badge: {
      style: 'rectangular',
      color: '#22D3EE',
    },
    supportedTypes: ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
    categoryColors: {
      TECHNICAL: { primaryColor: '#164E63', accentColor: '#06B6D4' },
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Demo templates linking to the themes
const demoTemplates = [
  {
    templateId: 'template_classic_prof',
    name: 'Classic Professional Certificate',
    description: 'Perfect for corporate and professional recognition',
    category: 'professional',
    themeId: 'theme_classic_professional',
    previewUrl: '/templates/preview-classic-professional.png',
    thumbnailUrl: '/templates/thumb-classic-professional.png',
    sampleCertificate: {
      name: 'John Anderson',
      eventName: 'Leadership Excellence Program',
      grade: 'Outstanding Performance',
      institutionName: 'Professional Development Institute',
    },
    timesUsed: 0,
    rating: 4.8,
    isActive: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    templateId: 'template_modern_minimal',
    name: 'Modern Minimal Certificate',
    description: 'Contemporary design for tech companies and startups',
    category: 'modern',
    themeId: 'theme_modern_minimal',
    previewUrl: '/templates/preview-modern-minimal.png',
    thumbnailUrl: '/templates/thumb-modern-minimal.png',
    sampleCertificate: {
      name: 'Sarah Chen',
      eventName: 'Innovation Workshop 2024',
      grade: 'First Prize',
      institutionName: 'Tech Innovation Hub',
    },
    timesUsed: 0,
    rating: 4.9,
    isActive: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    templateId: 'template_elegant_gold',
    name: 'Elegant Gold Certificate',
    description: 'Luxurious design for premium events and achievements',
    category: 'classic',
    themeId: 'theme_elegant_gold',
    previewUrl: '/templates/preview-elegant-gold.png',
    thumbnailUrl: '/templates/thumb-elegant-gold.png',
    sampleCertificate: {
      name: 'Michael Roberts',
      eventName: 'Annual Excellence Awards',
      grade: 'Winner',
      institutionName: 'Excellence Foundation',
    },
    timesUsed: 0,
    rating: 4.7,
    isActive: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    templateId: 'template_academic_burgundy',
    name: 'Academic Burgundy Certificate',
    description: 'Traditional academic style for educational institutions',
    category: 'academic',
    themeId: 'theme_academic_burgundy',
    previewUrl: '/templates/preview-academic-burgundy.png',
    thumbnailUrl: '/templates/thumb-academic-burgundy.png',
    sampleCertificate: {
      name: 'Emily Thompson',
      eventName: 'Academic Excellence Program',
      grade: 'First Prize',
      institutionName: 'State University',
    },
    timesUsed: 0,
    rating: 4.6,
    isActive: true,
    featured: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    templateId: 'template_tech_cyan',
    name: 'Tech Cyan Certificate',
    description: 'Modern tech-focused design for hackathons and coding events',
    category: 'modern',
    themeId: 'theme_tech_cyan',
    previewUrl: '/templates/preview-tech-cyan.png',
    thumbnailUrl: '/templates/thumb-tech-cyan.png',
    sampleCertificate: {
      name: 'Alex Kumar',
      eventName: 'National Hackathon 2024',
      grade: 'Winner',
      institutionName: 'Tech Education Center',
    },
    timesUsed: 0,
    rating: 4.9,
    isActive: true,
    featured: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

async function seedDemoTemplates() {
  console.log('🌱 Starting demo templates seeding...\n');

  let client;

  try {
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    client = await MongoClient.connect(MONGODB_URI);
    const db = client.db(DB_NAME);
    console.log('✅ Connected to MongoDB\n');

    // Create demo themes
    console.log('🎨 Creating demo themes...');
    
    for (const theme of demoThemes) {
      const existing = await db.collection('certificate_themes')
        .findOne({ themeId: theme.themeId });

      if (existing) {
        console.log(`  ⚠️  Theme "${theme.name}" already exists, updating...`);
        await db.collection('certificate_themes').updateOne(
          { themeId: theme.themeId },
          { $set: { ...theme, updatedAt: new Date() } }
        );
      } else {
        await db.collection('certificate_themes').insertOne(theme);
        console.log(`  ✓ Created theme: ${theme.name}`);
      }
    }

    console.log('✅ Demo themes created\n');

    // Create demo templates
    console.log('📋 Creating demo templates...');
    
    for (const template of demoTemplates) {
      const existing = await db.collection('demo_templates')
        .findOne({ templateId: template.templateId });

      if (existing) {
        console.log(`  ⚠️  Template "${template.name}" already exists, updating...`);
        await db.collection('demo_templates').updateOne(
          { templateId: template.templateId },
          { $set: { ...template, updatedAt: new Date() } }
        );
      } else {
        await db.collection('demo_templates').insertOne(template);
        console.log(`  ✓ Created template: ${template.name}`);
      }
    }

    console.log('✅ Demo templates created\n');

    // Create indexes
    console.log('🔍 Creating indexes...');
    
    await db.collection('demo_templates').createIndex({ templateId: 1 }, { unique: true });
    await db.collection('demo_templates').createIndex({ category: 1 });
    await db.collection('demo_templates').createIndex({ featured: 1 });
    await db.collection('demo_templates').createIndex({ themeId: 1 });

    console.log('✅ Indexes created\n');

    // Summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ SEEDING COMPLETED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`\n  • ${demoThemes.length} demo themes created/updated`);
    console.log(`  • ${demoTemplates.length} demo templates created/updated`);
    console.log('\nThemes created:');
    demoThemes.forEach(theme => {
      console.log(`  - ${theme.name} (${theme.themeId})`);
    });
    console.log('\n');

  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    console.error(error.stack);
  } finally {
    if (client) {
      await client.close();
      console.log('📡 MongoDB connection closed');
    }
  }
}

// Run seeding
seedDemoTemplates();
