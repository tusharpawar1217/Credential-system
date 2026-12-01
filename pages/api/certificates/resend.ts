import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { sendCertificateEmail } from '@/lib/email';
import { ObjectId } from 'mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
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

    // Check institution access
    if (!isSuperAdmin(req.user)) {
      const institutionId = getUserInstitutionId(req);
      
      if (certificate.institutionId !== institutionId) {
        return res.status(403).json({ 
          error: 'Forbidden: You do not have access to this certificate' 
        });
      }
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

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId: certificate.institutionId,
      action: 'certificate_email_resent',
      resource: 'certificate',
      resourceId: certificate.credentialId,
      details: { 
        oldEmail: certificate.email,
        newEmail,
        name: certificate.name,
      },
      timestamp: new Date(),
    });

    res.status(200).json({ success: true, message: 'Email resent successfully' });
  } catch (error: any) {
    console.error('Resend email error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
