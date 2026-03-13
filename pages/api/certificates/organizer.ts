import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { generateOrganizerCertificatePDF } from '@/lib/certificate-organizer';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate } from '@/lib/utils';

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
    const { name, email, role, category, eventName } = req.body;

    if (!name || !email || !role || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Clean all text fields to remove invisible Unicode characters
    const cleanName = cleanText(name);
    const cleanEmail = cleanText(email);
    const cleanRole = cleanText(role);
    const cleanEventName = eventName ? cleanText(eventName) : undefined;

    const credentialId = generateCredentialId();
    const issueDate = getCertificateDate();

    const pdfBuffer = await generateOrganizerCertificatePDF(
      cleanName,
      cleanRole,
      credentialId,
      issueDate,
      category,
      cleanEventName
    );

    const storageUrl = await uploadToStorage(
      pdfBuffer,
      `${credentialId}_${cleanName.replace(/\s+/g, '_')}.pdf`
    );

    const eventDisplayName = cleanEventName || `Organizer - ${cleanRole}`;
    await sendCertificateEmail(cleanEmail, cleanName, eventDisplayName, storageUrl, credentialId);

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check for existing organizer certificate
    const existingCert = await db.collection('certificates').findOne({
      name: cleanName,
      eventName: eventDisplayName,
      grade: cleanRole,
      category,
      isOrganizer: true
    });

    if (existingCert) {
      return res.status(409).json({ 
        error: 'Duplicate certificate detected',
        message: `An organizer certificate already exists for ${cleanName} as ${cleanRole}`,
        existingCredentialId: existingCert.credentialId
      });
    }

    await db.collection('certificates').insertOne({
      name: cleanName,
      email: cleanEmail,
      grade: cleanRole,
      eventName: eventDisplayName,
      certificateType: 'APPRECIATION',
      category,
      isOrganizer: true,
      credentialId,
      certificateUrl: storageUrl,
      issueDate,
      createdAt: new Date(),
    });

    res.status(200).json({ success: true, credentialId });
  } catch (error: any) {
    console.error('Organizer certificate error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
