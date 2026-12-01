import { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { handleApiError } from '@/lib/error-handler';

/**
 * Log certificate verification
 * Public endpoint - no authentication required
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { credentialId } = req.body;

    if (!credentialId) {
      return res.status(400).json({ error: 'Credential ID is required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Increment verification count on certificate
    const result = await db.collection('certificates').updateOne(
      { credentialId: credentialId.toUpperCase() },
      { 
        $inc: { verificationCount: 1 },
        $set: { lastVerified: new Date() }
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Optionally: Log detailed verification history
    await db.collection('verification_logs').insertOne({
      credentialId: credentialId.toUpperCase(),
      timestamp: new Date(),
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({ 
      success: true,
      message: 'Verification logged successfully'
    });
  } catch (error: any) {
    console.error('Log verification error:', error);
    return handleApiError(error, res);
  }
}
