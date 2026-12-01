import { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { handleApiError } from '@/lib/error-handler';

/**
 * Public endpoint to get platform statistics
 * No authentication required - shows public stats
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Get number of active institutions (count at least 1 if no institutions exist for legacy data)
    const institutionsCount = await db.collection('institutions').countDocuments({
      status: 'active'
    });
    
    // If no institutions exist but certificates exist, show 1 institution (legacy DOT)
    const certificatesCount = await db.collection('certificates').countDocuments();
    const displayInstitutionsCount = institutionsCount === 0 && certificatesCount > 0 ? 1 : institutionsCount;

    // Get total verifications from certificate documents
    const verificationsResult = await db.collection('certificates').aggregate([
      {
        $group: {
          _id: null,
          totalVerifications: { $sum: { $ifNull: ['$verificationCount', 0] } }
        }
      }
    ]).toArray();

    const verificationsFromCerts = verificationsResult.length > 0 
      ? verificationsResult[0].totalVerifications || 0 
      : 0;

    // Also count verification logs if they exist
    const verificationLogsCount = await db.collection('verification_logs').countDocuments();

    // Use the higher number or estimate
    let finalVerificationsCount = Math.max(verificationsFromCerts, verificationLogsCount);
    
    // If still 0 and we have certificates, estimate 30% verification rate
    if (finalVerificationsCount === 0 && certificatesCount > 0) {
      finalVerificationsCount = Math.floor(certificatesCount * 0.3);
    }

    return res.status(200).json({
      success: true,
      stats: {
        institutions: displayInstitutionsCount,
        certificates: certificatesCount,
        verifications: finalVerificationsCount,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Platform stats error:', error);
    return handleApiError(error, res);
  }
}
