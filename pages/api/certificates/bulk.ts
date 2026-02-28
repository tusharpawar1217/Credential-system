import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import Papa from 'papaparse';
import fs from 'fs';
import clientPromise from '@/lib/mongodb';
import { generateCertificatePDF } from '@/lib/certificate';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, formatDate } from '@/lib/utils';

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
    const form = formidable({});
    const [fields, files] = await form.parse(req);

    const eventName = fields.eventName?.[0];
    const file = files.file?.[0];

    if (!eventName || !file) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const csvContent = fs.readFileSync(file.filepath, 'utf-8');
    const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });

    const client = await clientPromise;
    const db = client.db('dot-certificates');
    const certificates = [];

    for (const row of parsed.data as any[]) {
      const { Name, Email, Grade } = row;
      
      if (!Name || !Email || !Grade) continue;

      const credentialId = generateCredentialId();
      const issueDate = formatDate(new Date());

      const pdfBuffer = await generateCertificatePDF(
        Name,
        eventName,
        Grade,
        credentialId,
        issueDate
      );

      const storageUrl = await uploadToStorage(
        pdfBuffer,
        `${credentialId}_${Name.replace(/\s+/g, '_')}.pdf`
      );

      await sendCertificateEmail(Email, Name, eventName, storageUrl, credentialId);

      certificates.push({
        name: Name,
        email: Email,
        grade: Grade,
        eventName,
        credentialId,
        certificateUrl: storageUrl,
        issueDate,
        createdAt: new Date(),
      });
    }

    await db.collection('certificates').insertMany(certificates);

    res.status(200).json({ success: true, count: certificates.length });
  } catch (error: any) {
    console.error('Bulk upload error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
