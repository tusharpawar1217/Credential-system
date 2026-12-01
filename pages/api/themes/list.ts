import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

/**
 * GET /api/themes/list
 * List certificate themes
 * - Super admin: sees all themes or filter by institution
 * - Institution users: see their own themes + public themes
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { institutionId, includePublic = 'true', page = '1', limit = '20' } = req.query;

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    let query: any;

    if (isSuperAdmin(req.user)) {
      // Super admin can filter by institution or see all
      if (institutionId) {
        query = { institutionId };
      } else {
        query = {}; // All themes
      }
    } else {
      // Institution users see their own themes + public themes
      const userInstitutionId = getUserInstitutionId(req);
      
      if (!userInstitutionId) {
        return res.status(400).json({ error: 'No institution associated with user' });
      }

      if (includePublic === 'true') {
        query = {
          $or: [
            { institutionId: userInstitutionId },
            { isPublic: true },
          ],
        };
      } else {
        query = { institutionId: userInstitutionId };
      }
    }

    const themes = await db.collection('certificate_themes')
      .find(query)
      .sort({ isDefault: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .toArray();

    const total = await db.collection('certificate_themes').countDocuments(query);

    // Get institution info for each theme
    const themesWithInstitution = await Promise.all(
      themes.map(async (theme) => {
        if (theme.institutionId) {
          const institution = await db.collection('institutions')
            .findOne(
              { institutionId: theme.institutionId },
              { projection: { name: 1, institutionId: 1 } }
            );
          return { ...theme, institution };
        }
        return theme;
      })
    );

    res.status(200).json({
      themes: themesWithInstitution,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('List themes error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
