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

    // Count all certificates in the database
    const certificatesCount = await db.collection('certificates').countDocuments();
    console.log('Total certificates in database:', certificatesCount);

    // Get number of active institutions in the new system
    const newInstitutionsCount = await db.collection('institutions').countDocuments({
      status: 'active'
    });
    console.log('New institutions count:', newInstitutionsCount);
    
    // If no new institutions exist but certificates exist, count unique institution prefixes from credential IDs
    let totalInstitutionsCount = newInstitutionsCount;
    
    if (newInstitutionsCount === 0 && certificatesCount > 0) {
      // Extract unique institution prefixes from existing credentials (e.g., DOT-SPPU from DOT-SPPU-XXXXX)
      const uniquePrefixes = await db.collection('certificates').aggregate([
        {
          $project: {
            prefix: {
              $arrayElemAt: [
                { $split: ['$credentialId', '-'] },
                0
              ]
            }
          }
        },
        {
          $group: {
            _id: '$prefix'
          }
        },
        {
          $count: 'total'
        }
      ]).toArray();
      
      totalInstitutionsCount = uniquePrefixes.length > 0 ? uniquePrefixes[0].total : 1;
      console.log('Legacy institutions detected from prefixes:', totalInstitutionsCount);
    }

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
    console.log('Verifications from certificates:', verificationsFromCerts);

    // Also count verification logs if they exist
    const verificationLogsCount = await db.collection('verification_logs').countDocuments();
    console.log('Verification logs count:', verificationLogsCount);

    // Use the higher number or estimate
    let finalVerificationsCount = Math.max(verificationsFromCerts, verificationLogsCount);
    
    // If still 0 and we have certificates, estimate 30% verification rate
    if (finalVerificationsCount === 0 && certificatesCount > 0) {
      finalVerificationsCount = Math.floor(certificatesCount * 0.3);
      console.log('Estimated verifications (30%):', finalVerificationsCount);
    }

    const result = {
      success: true,
      stats: {
        institutions: totalInstitutionsCount,
        certificates: certificatesCount,
        verifications: finalVerificationsCount,
      },
      timestamp: new Date().toISOString(),
    };

    console.log('Returning stats:', result.stats);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Platform stats error:', error);
    return handleApiError(error, res);
  }
}
