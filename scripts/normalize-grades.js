/**
 * Script to normalize all grade/achievement values in existing certificates
 * This ensures consistent statistics by converting variations like "Runner-up" to "Runner Up"
 * 
 * Usage: node scripts/normalize-grades.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env' });

// Normalize grade/achievement values for consistent storage and statistics
function normalizeGrade(grade) {
  if (!grade) return grade;
  
  // Convert to lowercase and trim for comparison
  const normalized = grade.toLowerCase().trim();
  
  // Map variations to standard values
  const gradeMap = {
    'winner': 'Winner',
    'first prize': 'First Prize',
    'first': 'First Prize',
    '1st prize': 'First Prize',
    '1st': 'First Prize',
    'second prize': 'Second Prize',
    'second': 'Second Prize',
    '2nd prize': 'Second Prize',
    '2nd': 'Second Prize',
    'third prize': 'Third Prize',
    'third': 'Third Prize',
    '3rd prize': 'Third Prize',
    '3rd': 'Third Prize',
    'runner up': 'Runner-up',
    'runner-up': 'Runner-up',
    'runnerup': 'Runner-up',
    'participant': 'Participant',
    'participation': 'Participant',
    'excellence': 'Excellence',
    'outstanding performance': 'Outstanding Performance',
    'outstanding': 'Outstanding Performance',
  };
  
  // Return mapped value or original with proper capitalization
  return gradeMap[normalized] || grade.trim();
}

async function normalizeAllGrades() {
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

    // Get all certificates
    const certificates = await collection.find({}).toArray();
    console.log(`📊 Found ${certificates.length} certificates to process`);

    let updatedCount = 0;
    let unchangedCount = 0;

    // Process each certificate
    for (const cert of certificates) {
      const originalGrade = cert.grade;
      const normalizedGrade = normalizeGrade(originalGrade);

      if (originalGrade !== normalizedGrade) {
        // Update the certificate with normalized grade
        await collection.updateOne(
          { _id: cert._id },
          { $set: { grade: normalizedGrade } }
        );
        console.log(`✏️  Updated: "${originalGrade}" → "${normalizedGrade}" (${cert.name})`);
        updatedCount++;
      } else {
        unchangedCount++;
      }
    }

    console.log('\n📈 Summary:');
    console.log(`   ✅ Updated: ${updatedCount} certificates`);
    console.log(`   ⏭️  Unchanged: ${unchangedCount} certificates`);
    console.log(`   📊 Total: ${certificates.length} certificates`);
    console.log('\n🎉 Grade normalization complete!');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('👋 Disconnected from MongoDB');
  }
}

// Run the script
normalizeAllGrades();
