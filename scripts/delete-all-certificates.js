const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

async function deleteAllCertificates() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('❌ MONGODB_URI not found in environment variables');
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    console.log('🔌 Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db('dot-certificates');
    const collection = db.collection('certificates');

    // Count existing certificates
    const count = await collection.countDocuments();
    console.log(`\n📊 Found ${count} certificates in database`);

    if (count === 0) {
      console.log('✅ Database is already empty. Nothing to delete.');
      return;
    }

    // Ask for confirmation
    console.log('\n⚠️  WARNING: This will permanently delete ALL certificates!');
    console.log('⚠️  This action CANNOT be undone!');
    console.log('\nTo proceed, run this script with --confirm flag:');
    console.log('node scripts/delete-all-certificates.js --confirm');

    // Check for confirmation flag
    if (!process.argv.includes('--confirm')) {
      console.log('\n❌ Deletion cancelled. No certificates were deleted.');
      return;
    }

    console.log('\n🗑️  Deleting all certificates...');
    const result = await collection.deleteMany({});
    
    console.log(`\n✅ Successfully deleted ${result.deletedCount} certificates`);
    console.log('✅ Database is now empty and ready for fresh certificate generation');
    
    // Verify deletion
    const remainingCount = await collection.countDocuments();
    console.log(`\n📊 Remaining certificates: ${remainingCount}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

deleteAllCertificates();
