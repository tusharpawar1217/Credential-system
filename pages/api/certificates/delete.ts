import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin, isInstitutionAdmin } from '@/lib/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { certificateId } = req.body;

    if (!certificateId) {
      return res.status(400).json({ error: 'Missing certificate ID' });
    }

    // Only super admin and institution admin can delete certificates
    if (!isSuperAdmin(req.user) && !isInstitutionAdmin(req.user)) {
      return res.status(403).json({ 
        error: 'Forbidden: Only administrators can delete certificates' 
      });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Get certificate first to verify ownership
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

    // Delete the certificate
    const result = await db.collection('certificates').deleteOne({
      _id: new ObjectId(certificateId)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Decrement institution's certificate count
    if (certificate.institutionId) {
      await db.collection('institutions').updateOne(
        { institutionId: certificate.institutionId },
        { 
          $inc: { certificatesUsed: -1 },
          $set: { updatedAt: new Date() }
        }
      );
    }

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId: certificate.institutionId,
      action: 'certificate_deleted',
      resource: 'certificate',
      resourceId: certificate.credentialId,
      details: { 
        name: certificate.name,
        eventName: certificate.eventName,
      },
      timestamp: new Date(),
    });

    res.status(200).json({ success: true, message: 'Certificate deleted successfully' });
  } catch (error: any) {
    console.error('Delete certificate error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
