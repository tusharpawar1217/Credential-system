import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { generateOrganizerCertificatePDF } from '@/lib/certificate-organizer';
import { uploadToStorage } from '@/lib/storage';
import { sendCertificateEmail } from '@/lib/email';
import { generateCredentialId, getCertificateDate } from '@/lib/utils';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, role, category } = req.body;

    if (!name || !email || !role || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const credentialId = generateCredentialId();
    const issueDate = getCertificateDate();

    const pdfBuffer = await generateOrganizerCertificatePDF(
      name,
      role,
      credentialId,
      issueDate,
      category
    );

    const storageUrl = await uploadToStorage(
      pdfBuffer,
      `${credentialId}_${name.replace(/\s+/g, '_')}.pdf`
    );

    await sendCertificateEmail(email, name, `Organizer - ${role}`, storageUrl, credentialId);

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    await db.collection('certificates').insertOne({
      name,
      email,
      grade: role,
      eventName: `Organizer - ${role}`,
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
