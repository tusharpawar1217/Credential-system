import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { generateThemeId } from '@/lib/utils';
import { canManageInstitution } from '@/lib/auth';

/**
 * POST /api/themes/create
 * Create a new certificate theme
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      name,
      description,
      institutionId,
      isPublic = false,
      isDefault = false,
      layout = 'landscape',
      colors,
      fonts,
      border,
      cornerAccents = true,
      badge,
      supportedTypes = ['APPRECIATION', 'PARTICIPATION', 'ACHIEVEMENT'],
      categoryColors,
    } = req.body;

    // Validate required fields
    if (!name || !colors || !fonts || !border || !badge) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, colors, fonts, border, badge' 
      });
    }

    // Determine target institution
    let targetInstitutionId = institutionId || getUserInstitutionId(req);

    if (!targetInstitutionId) {
      return res.status(400).json({ error: 'Institution ID is required' });
    }

    // Check permission
    if (!canManageInstitution(req.user, targetInstitutionId)) {
      return res.status(403).json({ 
        error: 'Forbidden: Cannot create themes for this institution' 
      });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Verify institution exists
    const institution = await db.collection('institutions')
      .findOne({ institutionId: targetInstitutionId });

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // If setting as default, unset other default themes for this institution
    if (isDefault) {
      await db.collection('certificate_themes').updateMany(
        { institutionId: targetInstitutionId, isDefault: true },
        { $set: { isDefault: false } }
      );
    }

    // Generate theme ID
    const themeId = generateThemeId();

    // Create theme
    const newTheme = {
      themeId,
      name,
      description: description || '',
      institutionId: targetInstitutionId,
      isPublic,
      isDefault,
      layout,
      colors: {
        primaryColor: colors.primaryColor || '#17594A',
        accentColor: colors.accentColor || '#4FB09E',
        textColor: colors.textColor || '#333333',
        backgroundColor: colors.backgroundColor || '#FFFFFF',
        borderColor: colors.borderColor || '#17594A',
      },
      fonts: {
        titleFont: fonts.titleFont || 'TimesRoman',
        bodyFont: fonts.bodyFont || 'TimesRoman',
        titleSize: fonts.titleSize || 58,
        bodySize: fonts.bodySize || 14,
      },
      border: {
        style: border.style || 'double',
        width: border.width || 2,
        color: border.color || '#17594A',
      },
      cornerAccents,
      badge: {
        style: badge.style || 'rounded',
        color: badge.color || '#4FB09E',
      },
      supportedTypes,
      categoryColors: categoryColors || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection('certificate_themes').insertOne(newTheme);

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId: targetInstitutionId,
      action: 'theme_created',
      resource: 'certificate_theme',
      resourceId: themeId,
      details: { name, isDefault, isPublic },
      timestamp: new Date(),
    });

    res.status(201).json({ 
      success: true, 
      themeId,
      message: 'Certificate theme created successfully' 
    });
  } catch (error: any) {
    console.error('Create theme error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
