import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { generateThemeId } from '@/lib/utils';
import { canManageInstitution, isSuperAdmin } from '@/lib/auth';

/**
 * POST /api/themes/duplicate
 * Duplicate/clone an existing theme
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { themeId, newName, targetInstitutionId } = req.body;

    if (!themeId) {
      return res.status(400).json({ error: 'Theme ID is required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Get source theme
    const sourceTheme = await db.collection('certificate_themes')
      .findOne({ themeId });

    if (!sourceTheme) {
      return res.status(404).json({ error: 'Source theme not found' });
    }

    // Check if user can access source theme
    const userInstitutionId = getUserInstitutionId(req);
    const canAccessSource = 
      isSuperAdmin(req.user) ||
      sourceTheme.isPublic ||
      (sourceTheme.institutionId === userInstitutionId);

    if (!canAccessSource) {
      return res.status(403).json({ 
        error: 'Forbidden: You do not have access to this theme' 
      });
    }

    // Determine target institution
    let targetInstId = targetInstitutionId || userInstitutionId;

    if (!targetInstId) {
      return res.status(400).json({ error: 'Target institution ID is required' });
    }

    // Check if user can manage target institution
    if (!canManageInstitution(req.user, targetInstId)) {
      return res.status(403).json({ 
        error: 'Forbidden: Cannot create themes for target institution' 
      });
    }

    // Verify target institution exists
    const targetInstitution = await db.collection('institutions')
      .findOne({ institutionId: targetInstId });

    if (!targetInstitution) {
      return res.status(404).json({ error: 'Target institution not found' });
    }

    // Generate new theme ID
    const newThemeId = generateThemeId();

    // Create duplicated theme
    const { _id, themeId: _, createdAt, updatedAt, ...themeData } = sourceTheme;

    const duplicatedTheme = {
      ...themeData,
      themeId: newThemeId,
      name: newName || `${sourceTheme.name} (Copy)`,
      institutionId: targetInstId,
      isDefault: false, // Never duplicate as default
      isPublic: false, // Never duplicate as public
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection('certificate_themes').insertOne(duplicatedTheme);

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId: targetInstId,
      action: 'theme_duplicated',
      resource: 'certificate_theme',
      resourceId: newThemeId,
      details: { 
        sourceThemeId: themeId,
        sourceName: sourceTheme.name,
        newName: duplicatedTheme.name,
      },
      timestamp: new Date(),
    });

    res.status(201).json({ 
      success: true, 
      themeId: newThemeId,
      message: 'Theme duplicated successfully' 
    });
  } catch (error: any) {
    console.error('Duplicate theme error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
