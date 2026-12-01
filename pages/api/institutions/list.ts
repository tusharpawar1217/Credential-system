import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

/**
 * GET /api/institutions/list
 * List all institutions (Super Admin) or current institution (Others)
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Super admin sees all institutions
    if (isSuperAdmin(req.user)) {
      const { page = '1', limit = '10', status, search } = req.query;
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      // Build query
      const query: any = {};
      if (status) {
        query.status = status;
      }
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { institutionId: { $regex: search, $options: 'i' } },
        ];
      }

      const institutions = await db.collection('institutions')
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .toArray();

      const total = await db.collection('institutions').countDocuments(query);

      // Get certificate counts for each institution
      const institutionsWithStats = await Promise.all(
        institutions.map(async (inst) => {
          const certificateCount = await db.collection('certificates')
            .countDocuments({ institutionId: inst.institutionId });
          
          const userCount = await db.collection('users')
            .countDocuments({ institutionId: inst.institutionId });

          return {
            ...inst,
            stats: {
              totalCertificates: certificateCount,
              totalUsers: userCount,
            },
          };
        })
      );

      return res.status(200).json({
        institutions: institutionsWithStats,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      });
    }

    // Other users see only their institution
    if (!req.user.institutionId) {
      return res.status(400).json({ error: 'No institution associated with user' });
    }

    const institution = await db.collection('institutions')
      .findOne({ institutionId: req.user.institutionId });

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Get stats
    const certificateCount = await db.collection('certificates')
      .countDocuments({ institutionId: req.user.institutionId });
    
    const userCount = await db.collection('users')
      .countDocuments({ institutionId: req.user.institutionId });

    res.status(200).json({
      institution: {
        ...institution,
        stats: {
          totalCertificates: certificateCount,
          totalUsers: userCount,
        },
      },
    });
  } catch (error: any) {
    console.error('List institutions error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
