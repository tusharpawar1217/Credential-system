import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canAccessInstitutionData } from '@/lib/auth';

/**
 * GET /api/institutions/[id]
 * Get institution details by ID
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;
    const institutionId = id as string;

    if (!institutionId) {
      return res.status(400).json({ error: 'Institution ID is required' });
    }

    // Check access permission
    if (!canAccessInstitutionData(req.user, institutionId)) {
      return res.status(403).json({ 
        error: 'Forbidden: You do not have access to this institution' 
      });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    const institution = await db.collection('institutions')
      .findOne({ institutionId });

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Get statistics
    const certificateCount = await db.collection('certificates')
      .countDocuments({ institutionId });
    
    const userCount = await db.collection('users')
      .countDocuments({ institutionId });

    const themeCount = await db.collection('certificate_themes')
      .countDocuments({ institutionId });

    // Get recent certificates
    const recentCertificates = await db.collection('certificates')
      .find({ institutionId })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    // Get monthly certificate trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyCertificates = await db.collection('certificates')
      .aggregate([
        {
          $match: {
            institutionId,
            createdAt: { $gte: sixMonthsAgo },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1 },
        },
      ])
      .toArray();

    res.status(200).json({
      institution,
      stats: {
        totalCertificates: certificateCount,
        totalUsers: userCount,
        totalThemes: themeCount,
        certificatesUsed: institution.certificatesUsed || 0,
        certificateQuota: institution.certificateQuota || 0,
        quotaPercentage: institution.certificateQuota 
          ? Math.round((institution.certificatesUsed / institution.certificateQuota) * 100)
          : 0,
      },
      recentCertificates,
      monthlyCertificates,
    });
  } catch (error: any) {
    console.error('Get institution error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
