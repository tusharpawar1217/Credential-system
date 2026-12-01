import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canManageInstitution } from '@/lib/auth';

/**
 * DELETE /api/themes/delete
 * Delete a certificate theme
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { themeId } = req.body;

    if (!themeId) {
      return res.status(400).json({ error: 'Theme ID is required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Get existing theme
    const existingTheme = await db.collection('certificate_themes')
      .findOne({ themeId });

    if (!existingTheme) {
      return res.status(404).json({ error: 'Theme not found' });
    }

    // Check permission
    if (!canManageInstitution(req.user, existingTheme.institutionId)) {
      return res.status(403).json({ 
        error: 'Forbidden: Cannot delete this theme' 
      });
    }

    // Check if theme is in use
    const certificatesUsingTheme = await db.collection('certificates')
      .countDocuments({ themeId });

    if (certificatesUsingTheme > 0) {
      return res.status(400).json({ 
        error: `Cannot delete theme. It is currently used by ${certificatesUsingTheme} certificate(s)` 
      });
    }

    // Delete theme
    await db.collection('certificate_themes').deleteOne({ themeId });

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId: existingTheme.institutionId,
      action: 'theme_deleted',
      resource: 'certificate_theme',
      resourceId: themeId,
      details: { name: existingTheme.name },
      timestamp: new Date(),
    });

    res.status(200).json({ 
      success: true, 
      message: 'Theme deleted successfully' 
    });
  } catch (error: any) {
    console.error('Delete theme error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
