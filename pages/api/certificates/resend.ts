import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { sendCertificateEmail } from '@/lib/email';
import { ObjectId } from 'mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { certificateId, newEmail } = req.body;

    if (!certificateId || !newEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Find the certificate
    const certificate = await db.collection('certificates').findOne({
      _id: new ObjectId(certificateId)
    });

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Send email to new address
    await sendCertificateEmail(
      newEmail,
      certificate.name,
      certificate.eventName,
      certificate.certificateUrl,
      certificate.credentialId
    );

    // Update email in database
    await db.collection('certificates').updateOne(
      { _id: new ObjectId(certificateId) },
      { 
        $set: { 
          email: newEmail,
          lastEmailSent: new Date()
        } 
      }
    );

    res.status(200).json({ success: true, message: 'Email resent successfully' });
  } catch (error: any) {
    console.error('Resend email error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
