import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin, canAccessInstitutionData } from '@/lib/auth';

/**
 * GET /api/themes/[id]
 * Get theme details by ID
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;
    const themeId = id as string;

    if (!themeId) {
      return res.status(400).json({ error: 'Theme ID is required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    const theme = await db.collection('certificate_themes')
      .findOne({ themeId });

    if (!theme) {
      return res.status(404).json({ error: 'Theme not found' });
    }

    // Check access permission
    // Can access if: super admin, public theme, or belongs to user's institution
    const userInstitutionId = getUserInstitutionId(req);
    const canAccess = 
      isSuperAdmin(req.user) ||
      theme.isPublic ||
      (theme.institutionId === userInstitutionId);

    if (!canAccess) {
      return res.status(403).json({ 
        error: 'Forbidden: You do not have access to this theme' 
      });
    }

    // Get institution info
    let institution = null;
    if (theme.institutionId) {
      institution = await db.collection('institutions')
        .findOne(
          { institutionId: theme.institutionId },
          { projection: { name: 1, institutionId: 1, branding: 1 } }
        );
    }

    // Get usage stats
    const usageCount = await db.collection('certificates')
      .countDocuments({ themeId });

    res.status(200).json({
      theme,
      institution,
      stats: {
        timesUsed: usageCount,
      },
    });
  } catch (error: any) {
    console.error('Get theme error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
