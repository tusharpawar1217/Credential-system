import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canAccessInstitutionData, isSuperAdmin } from '@/lib/auth';

/**
 * GET /api/institutions/users/list
 * List users for an institution
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { institutionId, page = '1', limit = '20', status, role } = req.query;

    // Determine which institution to query
    let targetInstitutionId: string;
    
    if (isSuperAdmin(req.user)) {
      // Super admin can query any institution or all users
      targetInstitutionId = institutionId as string;
    } else {
      // Other users can only query their own institution
      if (!req.user.institutionId) {
        return res.status(400).json({ error: 'No institution associated with user' });
      }
      targetInstitutionId = req.user.institutionId;
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Build query
    const query: any = {};
    if (targetInstitutionId) {
      query.institutionId = targetInstitutionId;
    }
    if (status) {
      query.status = status;
    }
    if (role) {
      query.role = role;
    }

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Get users (exclude password field)
    const users = await db.collection('users')
      .find(query, { projection: { password: 0 } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .toArray();

    const total = await db.collection('users').countDocuments(query);

    // Get institution info for each user (if super admin viewing all)
    let usersWithInstitution = users;
    if (isSuperAdmin(req.user) && !institutionId) {
      usersWithInstitution = await Promise.all(
        users.map(async (user) => {
          if (user.institutionId) {
            const institution = await db.collection('institutions')
              .findOne(
                { institutionId: user.institutionId },
                { projection: { name: 1, institutionId: 1 } }
              );
            return { ...user, institution };
          }
          return user;
        })
      );
    }

    res.status(200).json({
      users: usersWithInstitution,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('List users error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
