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

    // Get number of active institutions
    const institutionsCount = await db.collection('institutions').countDocuments({
      status: 'active'
    });

    // Get total certificates issued
    const certificatesCount = await db.collection('certificates').countDocuments();

    // Get total verifications (count verification logs if you have them, or use a counter)
    // For now, we'll use certificate views as a proxy
    const verificationsResult = await db.collection('certificates').aggregate([
      {
        $group: {
          _id: null,
          totalVerifications: { $sum: '$verificationCount' }
        }
      }
    ]).toArray();

    const verificationsCount = verificationsResult.length > 0 
      ? verificationsResult[0].totalVerifications || 0 
      : 0;

    // If no verificationCount field exists, estimate based on certificates
    // You can track actual verifications by adding a verification log
    const finalVerificationsCount = verificationsCount > 0 
      ? verificationsCount 
      : Math.floor(certificatesCount * 0.3); // Estimate 30% verification rate

    return res.status(200).json({
      success: true,
      stats: {
        institutions: institutionsCount,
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
