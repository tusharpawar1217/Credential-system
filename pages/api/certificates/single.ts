import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { generateCertificatePDF } from '@/lib/certificate';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate, normalizeGrade } from '@/lib/utils';

// Function to clean text from invisible Unicode characters
function cleanText(text: string): string {
  if (!text) return text;
  
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u2060/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, grade, eventName, certificateType, category } = req.body;

    if (!name || !email || !grade || !eventName || !certificateType || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Clean all text fields to remove invisible Unicode characters
    const cleanName = cleanText(name);
    const cleanEmail = cleanText(email);
    const cleanGrade = normalizeGrade(cleanText(grade)); // Normalize grade for consistency
    const cleanEventName = cleanText(eventName);

    const credentialId = generateCredentialId();
    const issueDate = getCertificateDate(); // Use fixed date

    const pdfBuffer = await generateCertificatePDF(
      cleanName,
      cleanEventName,
      cleanGrade,
      credentialId,
      issueDate,
      certificateType,
      category
    );

    const storageUrl = await uploadToStorage(
      pdfBuffer,
      `${credentialId}_${cleanName.replace(/\s+/g, '_')}.pdf`
    );

    await sendCertificateEmail(cleanEmail, cleanName, cleanEventName, storageUrl, credentialId);

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check for existing certificate with same name, event, and grade
    const existingCert = await db.collection('certificates').findOne({
      name: cleanName,
      eventName: cleanEventName,
      grade: cleanGrade,
      certificateType,
      category
    });

    if (existingCert) {
      return res.status(409).json({ 
        error: 'Duplicate certificate detected',
        message: `A certificate already exists for ${cleanName} in ${cleanEventName} with grade ${cleanGrade}`,
        existingCredentialId: existingCert.credentialId
      });
    }

    await db.collection('certificates').insertOne({
      name: cleanName,
      email: cleanEmail,
      grade: cleanGrade,
      eventName: cleanEventName,
      certificateType,
      category,
      credentialId,
      certificateUrl: storageUrl,
      issueDate,
      createdAt: new Date(),
    });

    res.status(200).json({ success: true, credentialId });
  } catch (error: any) {
    console.error('Single certificate error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
