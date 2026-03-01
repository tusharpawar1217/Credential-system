// Quick MongoDB Connection Test
require('dotenv').config();
const { MongoClient } = require('mongodb');

async function testConnection() {
  console.log('🔍 Testing MongoDB connection...\n');
  
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('❌ MONGODB_URI not found in .env file');
    process.exit(1);
  }
  
  console.log('📝 Connection string:', uri.replace(/:[^:@]+@/, ':****@'));
  console.log('');
  
  try {
    console.log('⏳ Connecting to MongoDB...');
    const client = new MongoClient(uri);
    await client.connect();
    
    console.log('✅ Connected successfully!\n');
    
    // Test database access
    const db = client.db('dot-certificates');
    const collections = await db.listCollections().toArray();
    
    console.log('📊 Database: dot-certificates');
    console.log('📁 Collections:', collections.length > 0 ? collections.map(c => c.name).join(', ') : 'None (will be created automatically)');
    console.log('');
    
    // Test users collection
    const usersCount = await db.collection('users').countDocuments();
    const certsCount = await db.collection('certificates').countDocuments();
    
    console.log('👥 Users:', usersCount);
    console.log('📜 Certificates:', certsCount);
    console.log('');
    
    await client.close();
    console.log('✅ MongoDB connection test passed!');
    console.log('');
    console.log('You can now:');
    console.log('1. Run: node scripts/create-admin.js (to create admin user)');
    console.log('2. Run: npm run dev (to start the app)');
    
  } catch (error) {
    console.error('❌ Connection failed!\n');
    console.error('Error:', error.message);
    console.log('');
    console.log('💡 Possible solutions:');
    console.log('1. Check if your MongoDB cluster is running (not paused)');
    console.log('2. Verify username and password in connection string');
    console.log('3. Ensure 0.0.0.0/0 is whitelisted in Network Access');
    console.log('4. Check MongoDB Atlas status: https://status.mongodb.com');
    console.log('');
    console.log('📖 See MONGODB_FIX.md for detailed troubleshooting');
    process.exit(1);
  }
}

testConnection();
