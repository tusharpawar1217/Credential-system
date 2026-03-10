import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import Papa from 'papaparse';
import fs from 'fs';
import clientPromise from '@/lib/mongodb';
import { generateCertificatePDF } from '@/lib/certificate';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate } from '@/lib/utils';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('📦 Bulk upload started...');
    
    const form = formidable({});
    const [fields, files] = await form.parse(req);

    const eventName = fields.eventName?.[0];
    const certificateType = fields.certificateType?.[0];
    const category = fields.category?.[0];
    const file = files.file?.[0];

    if (!eventName || !certificateType || !category || !file) {
      console.error('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields' });
    }

    console.log(`📄 Processing CSV file: ${file.originalFilename}`);
    console.log(`🎯 Event: ${eventName}`);
    console.log(`📜 Certificate Type: ${certificateType}`);
    console.log(`🏷️  Category: ${category}`);

    const csvContent = fs.readFileSync(file.filepath, 'utf-8');
    const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });

    console.log(`📊 Found ${parsed.data.length} rows in CSV`);

    const client = await clientPromise;
    const db = client.db('dot-certificates');
    const certificates = [];
    let processedCount = 0;

    for (const row of parsed.data as any[]) {
      const { Name, Email, Grade, 'Grade/Role': GradeRole } = row;
      
      // Support both "Grade" and "Grade/Role" column names
      const grade = Grade || GradeRole;
      
      if (!Name || !Email || !grade) {
        console.log(`⚠️  Skipping invalid row: ${JSON.stringify(row)}`);
        continue;
      }

      processedCount++;
      console.log(`\n🔄 Processing ${processedCount}/${parsed.data.length}: ${Name}`);

      const credentialId = generateCredentialId();
      const issueDate = getCertificateDate(); // Use fixed date

      console.log(`📝 Generating PDF for ${Name}...`);
      const pdfBuffer = await generateCertificatePDF(
        Name,
        eventName,
        grade,
        credentialId,
        issueDate,
        certificateType as 'APPRECIATION' | 'PARTICIPATION',
        category as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'
      );

      console.log(`☁️  Uploading to storage...`);
      const storageUrl = await uploadToStorage(
        pdfBuffer,
        `${credentialId}_${Name.replace(/\s+/g, '_')}.pdf`
      );

      console.log(`📧 Sending email to ${Email}...`);
      await sendCertificateEmail(Email, Name, eventName, storageUrl, credentialId);

      certificates.push({
        name: Name,
        email: Email,
        grade: grade,
        eventName,
        certificateType,
        category,
        credentialId,
        certificateUrl: storageUrl,
        issueDate,
        createdAt: new Date(),
      });

      console.log(`✅ Completed ${Name}`);
    }

    if (certificates.length > 0) {
      console.log(`\n💾 Saving ${certificates.length} certificates to database...`);
      await db.collection('certificates').insertMany(certificates);
      console.log(`✅ All certificates saved!`);
    }

    console.log(`\n🎉 Bulk upload complete! Processed ${certificates.length} certificates`);
    res.status(200).json({ success: true, count: certificates.length });
  } catch (error: any) {
    console.error('❌ Bulk upload error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
