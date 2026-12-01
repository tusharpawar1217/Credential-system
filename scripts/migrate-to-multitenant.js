/**
 * Migration Script: Single-Tenant to Multi-Tenant
 * 
 * This script migrates the existing single-tenant SPPU certificate system
 * to a multi-tenant architecture.
 * 
 * What it does:
 * 1. Creates default SPPU institution
 * 2. Migrates existing users to link with SPPU institution
 * 3. Migrates existing certificates to link with SPPU institution
 * 4. Creates default super admin user
 * 5. Creates default certificate theme based on current design
 * 
 * Usage: node scripts/migrate-to-multitenant.js
 */

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const readline = require('readline');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = 'dot-certificates';

// Default SPPU Institution ID
const SPPU_INSTITUTION_ID = 'inst_sppu_default';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function migrate() {
  console.log('🚀 Starting Multi-Tenant Migration...\n');

  let client;

  try {
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    client = await MongoClient.connect(MONGODB_URI);
    const db = client.db(DB_NAME);
    console.log('✅ Connected to MongoDB\n');

    // Step 1: Create default SPPU institution
    console.log('📋 Step 1: Creating default SPPU institution...');
    
    const existingInstitution = await db.collection('institutions').findOne({
      institutionId: SPPU_INSTITUTION_ID
    });

    if (existingInstitution) {
      console.log('⚠️  SPPU institution already exists. Skipping...\n');
    } else {
      const sppuInstitution = {
        institutionId: SPPU_INSTITUTION_ID,
        name: 'Savitribai Phule Pune University - Department of Technology',
        slug: 'sppu-dot',
        email: 'support@certifipro.edu',
        phone: '+91 8485833673',
        address: {
          line1: 'Department of Technology',
          line2: 'SPPU Campus',
          city: 'Pune',
          state: 'Maharashtra',
          postalCode: '411007',
          country: 'India'
        },
        website: 'https://certifipro.edu',
        subscriptionPlan: 'enterprise',
        status: 'active',
        certificateQuota: 10000, // High quota for existing institution
        certificatesUsed: 0,
        quotaResetDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        branding: {
          primaryColor: '#17594A',
          accentColor: '#4FB09E',
          signatoryName: 'DR. ADITYA ABHYANKAR',
          signatoryTitle: 'HEAD OF DEPARTMENT',
        },
        defaultContent: {
          institutionDisplayName: 'Department of Technology, Savitribai Phule Pune University, Pune',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.collection('institutions').insertOne(sppuInstitution);
      console.log('✅ SPPU institution created\n');
    }

    // Step 2: Migrate existing users
    console.log('👥 Step 2: Migrating existing users...');
    
    const usersWithoutInstitution = await db.collection('users').find({
      institutionId: { $exists: false }
    }).toArray();

    if (usersWithoutInstitution.length > 0) {
      console.log(`Found ${usersWithoutInstitution.length} users to migrate`);

      for (const user of usersWithoutInstitution) {
        // Update role mapping: admin -> institution_admin, coordinator -> coordinator
        const newRole = user.role === 'admin' ? 'institution_admin' : 'coordinator';

        await db.collection('users').updateOne(
          { _id: user._id },
          {
            $set: {
              institutionId: SPPU_INSTITUTION_ID,
              role: newRole,
              updatedAt: new Date(),
            }
          }
        );

        console.log(`  ✓ Migrated user: ${user.email} (${user.role} -> ${newRole})`);
      }

      console.log('✅ All users migrated\n');
    } else {
      console.log('⚠️  No users to migrate\n');
    }

    // Step 3: Migrate existing certificates
    console.log('📜 Step 3: Migrating existing certificates...');
    
    const certificatesWithoutInstitution = await db.collection('certificates').find({
      institutionId: { $exists: false }
    }).toArray();

    if (certificatesWithoutInstitution.length > 0) {
      console.log(`Found ${certificatesWithoutInstitution.length} certificates to migrate`);

      await db.collection('certificates').updateMany(
        { institutionId: { $exists: false } },
        {
          $set: {
            institutionId: SPPU_INSTITUTION_ID,
            themeId: 'theme_sppu_default', // Will create this theme next
          }
        }
      );

      // Update institution's certificate count
      const certCount = certificatesWithoutInstitution.length;
      await db.collection('institutions').updateOne(
        { institutionId: SPPU_INSTITUTION_ID },
        {
          $set: {
            certificatesUsed: certCount
          }
        }
      );

      console.log(`✅ Migrated ${certCount} certificates\n`);
    } else {
      console.log('⚠️  No certificates to migrate\n');
    }

    // Step 4: Create default certificate theme
    console.log('🎨 Step 4: Creating default certificate theme...');
    
    const existingTheme = await db.collection('certificate_themes').findOne({
      themeId: 'theme_sppu_default'
    });

    if (existingTheme) {
      console.log('⚠️  Default theme already exists. Skipping...\n');
    } else {
      const defaultTheme = {
        themeId: 'theme_sppu_default',
        name: 'SPPU Classic Theme',
        description: 'Default theme based on original SPPU certificate design',
        institutionId: SPPU_INSTITUTION_ID,
        isPublic: false,
        isDefault: true,
        layout: 'landscape',
        colors: {
          primaryColor: '#17594A',
          accentColor: '#4FB09E',
          textColor: '#333333',
          backgroundColor: '#FFFFFF',
          borderColor: '#17594A',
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
          color: '#17594A',
        },
        cornerAccents: true,
        badge: {
          style: 'rounded',
          color: '#4FB09E',
        },
        supportedTypes: ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
        categoryColors: {
          TECHNICAL: { primaryColor: '#17594A', accentColor: '#4FB09E' },
          CULTURAL: { primaryColor: '#662626', accentColor: '#B8850A' },
          SPORTS: { primaryColor: '#801919', accentColor: '#C79919' },
          MARKETING: { primaryColor: '#401059', accentColor: '#BF8C19' },
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.collection('certificate_themes').insertOne(defaultTheme);
      console.log('✅ Default theme created\n');
    }

    // Step 5: Create super admin user
    console.log('👤 Step 5: Creating super admin user...');
    
    const superAdminEmail = await question('Enter super admin email: ');
    const superAdminPassword = await question('Enter super admin password: ');
    const firstName = await question('Enter first name: ');
    const lastName = await question('Enter last name: ');

    const existingSuperAdmin = await db.collection('users').findOne({ 
      email: superAdminEmail 
    });

    if (existingSuperAdmin) {
      console.log('\n⚠️  User with this email already exists.');
      const makeSuper = await question('Convert to super admin? (yes/no): ');
      
      if (makeSuper.toLowerCase() === 'yes') {
        await db.collection('users').updateOne(
          { email: superAdminEmail },
          {
            $set: {
              role: 'super_admin',
              institutionId: null,
              updatedAt: new Date(),
            },
            $unset: {
              institutionId: ""
            }
          }
        );
        console.log('✅ User converted to super admin\n');
      }
    } else {
      const hashedPassword = await bcrypt.hash(superAdminPassword, 10);

      const superAdmin = {
        email: superAdminEmail,
        password: hashedPassword,
        role: 'super_admin',
        // No institutionId for super admin
        firstName,
        lastName,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.collection('users').insertOne(superAdmin);
      console.log('✅ Super admin user created\n');
    }

    // Step 6: Create indexes
    console.log('🔍 Step 6: Creating database indexes...');
    
    await db.collection('institutions').createIndex({ institutionId: 1 }, { unique: true });
    await db.collection('institutions').createIndex({ slug: 1 }, { unique: true });
    await db.collection('institutions').createIndex({ email: 1 }, { unique: true });
    await db.collection('institutions').createIndex({ status: 1 });

    await db.collection('certificate_themes').createIndex({ themeId: 1 }, { unique: true });
    await db.collection('certificate_themes').createIndex({ institutionId: 1 });
    await db.collection('certificate_themes').createIndex({ isPublic: 1 });

    await db.collection('certificates').createIndex({ institutionId: 1 });
    await db.collection('certificates').createIndex({ credentialId: 1 }, { unique: true });

    await db.collection('users').createIndex({ institutionId: 1 });
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('users').createIndex({ role: 1 });

    await db.collection('audit_logs').createIndex({ institutionId: 1 });
    await db.collection('audit_logs').createIndex({ userId: 1 });
    await db.collection('audit_logs').createIndex({ timestamp: -1 });

    console.log('✅ Indexes created\n');

    // Summary
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ MIGRATION COMPLETED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\nSummary:');
    console.log(`  • SPPU institution created with ID: ${SPPU_INSTITUTION_ID}`);
    console.log(`  • Users migrated and linked to SPPU`);
    console.log(`  • Certificates migrated and linked to SPPU`);
    console.log(`  • Default theme created`);
    console.log(`  • Super admin user created`);
    console.log(`  • Database indexes created`);
    console.log('\nNext steps:');
    console.log('  1. Test login with super admin credentials');
    console.log('  2. Verify existing certificates are visible');
    console.log('  3. Create new test institution via API');
    console.log('  4. Test certificate generation with new institution');
    console.log('\n');

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    console.error(error.stack);
  } finally {
    if (client) {
      await client.close();
      console.log('📡 MongoDB connection closed');
    }
    rl.close();
  }
}

// Run migration
migrate();
