/**
 * Script to fix organizer certificates that are missing the isOrganizer flag
 * This will identify organizer certificates by their event names and add the missing flag
 * 
 * Usage: node scripts/fix-organizer-flags.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env' });

async function fixOrganizerFlags() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('❌ MONGODB_URI not found in environment variables');
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db('dot-certificates');
    const collection = db.collection('certificates');

    // Find certificates that should be organizer certificates but are missing the flag
    // These are certificates where eventName starts with "Organizer -" or contains organizer-related terms
    const organizerCertificates = await collection.find({
      $or: [
        { eventName: { $regex: /^Organizer -/i } },
        { eventName: { $in: ['Hackathon', 'Esports', 'Tech Quiz', 'Tech Debate'] } },
        { grade: { $in: [
          'Tech Lead', 'Core Team Coordinator', 'Faculty Coordinator', 'Volunteer',
          'Course Coordinator', 'Class Coordinator', 'Event Coordinator', 'Technical Head',
          'Cultural Head', 'Cultural Coordinator', 'Sports Head', 'Sports Coordinator',
          'Marketing Head', 'Marketing Coordinator', 'Team Lead', 'Assistant Coordinator',
          'Administration Coordinator', 'Administration Team Lead', 'Administration Assistant'
        ] } }
      ],
      isOrganizer: { $ne: true } // Only update those that don't already have the flag
    }).toArray();

    console.log(`📊 Found ${organizerCertificates.length} certificates to update`);

    let updatedCount = 0;

    for (const cert of organizerCertificates) {
      // Update the certificate to add isOrganizer flag
      await collection.updateOne(
        { _id: cert._id },
        { 
          $set: { 
            isOrganizer: true,
            // Also update eventName to include "Organizer -" prefix if it doesn't have it
            eventName: cert.eventName.startsWith('Organizer -') ? cert.eventName : `Organizer - ${cert.grade}`
          }
        }
      );
      
      console.log(`✏️  Updated: ${cert.name} - ${cert.eventName} → Organizer certificate`);
      updatedCount++;
    }

    console.log('\n📈 Summary:');
    console.log(`   ✅ Updated: ${updatedCount} certificates`);
    console.log(`   📊 Total processed: ${organizerCertificates.length} certificates`);
    console.log('\n🎉 Organizer flag fix complete!');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('👋 Disconnected from MongoDB');
  }
}

// Run the script
fixOrganizerFlags();