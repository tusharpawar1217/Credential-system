/**
 * Script to activate all existing users in the database
 * Run this once to set status='active' for all existing users
 * 
 * Usage: node scripts/activate-existing-users.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

const uri = process.env.MONGODB_URI;

async function activateExistingUsers() {
  if (!uri) {
    console.error('❌ MONGODB_URI not found in environment variables');
    console.error('Make sure you have .env.local file with MONGODB_URI');
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✓ Connected to MongoDB');

    const db = client.db('dot-certificates');
    const usersCollection = db.collection('users');

    // Find all users without a status field or with inactive status
    const usersToUpdate = await usersCollection.find({
      $or: [
        { status: { $exists: false } },
        { status: null },
        { status: { $ne: 'active' } }
      ]
    }).toArray();

    console.log(`\n📊 Found ${usersToUpdate.length} users to activate\n`);

    if (usersToUpdate.length === 0) {
      console.log('✓ All users are already active!');
      return;
    }

    // Show users that will be updated
    usersToUpdate.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} - Current status: ${user.status || 'undefined'}`);
    });

    // Update all users to active status
    const result = await usersCollection.updateMany(
      {
        $or: [
          { status: { $exists: false } },
          { status: null },
          { status: { $ne: 'active' } }
        ]
      },
      {
        $set: { status: 'active' }
      }
    );

    console.log(`\n✓ Successfully activated ${result.modifiedCount} users`);
    console.log('✓ All existing users can now log in!\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.close();
    console.log('✓ Database connection closed');
  }
}

// Run the script
activateExistingUsers().catch(console.error);
