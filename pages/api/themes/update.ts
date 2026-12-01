import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canManageInstitution } from '@/lib/auth';

/**
 * PUT /api/themes/update
 * Update an existing certificate theme
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { themeId, ...updates } = req.body;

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
        error: 'Forbidden: Cannot update this theme' 
      });
    }

    // If setting as default, unset other default themes
    if (updates.isDefault === true) {
      await db.collection('certificate_themes').updateMany(
        { 
          institutionId: existingTheme.institutionId,
          themeId: { $ne: themeId },
          isDefault: true 
        },
        { $set: { isDefault: false } }
      );
    }

    // Prepare update object
    const allowedUpdates: any = {
      updatedAt: new Date(),
    };

    if (updates.name) allowedUpdates.name = updates.name;
    if (updates.description !== undefined) allowedUpdates.description = updates.description;
    if (updates.isPublic !== undefined) allowedUpdates.isPublic = updates.isPublic;
    if (updates.isDefault !== undefined) allowedUpdates.isDefault = updates.isDefault;
    if (updates.layout) allowedUpdates.layout = updates.layout;
    
    if (updates.colors) {
      allowedUpdates.colors = {
        ...existingTheme.colors,
        ...updates.colors,
      };
    }

    if (updates.fonts) {
      allowedUpdates.fonts = {
        ...existingTheme.fonts,
        ...updates.fonts,
      };
    }

    if (updates.border) {
      allowedUpdates.border = {
        ...existingTheme.border,
        ...updates.border,
      };
    }

    if (updates.badge) {
      allowedUpdates.badge = {
        ...existingTheme.badge,
        ...updates.badge,
      };
    }

    if (updates.cornerAccents !== undefined) {
      allowedUpdates.cornerAccents = updates.cornerAccents;
    }

    if (updates.supportedTypes) {
      allowedUpdates.supportedTypes = updates.supportedTypes;
    }

    if (updates.categoryColors) {
      allowedUpdates.categoryColors = {
        ...existingTheme.categoryColors,
        ...updates.categoryColors,
      };
    }

    // Update theme
    await db.collection('certificate_themes').updateOne(
      { themeId },
      { $set: allowedUpdates }
    );

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId: existingTheme.institutionId,
      action: 'theme_updated',
      resource: 'certificate_theme',
      resourceId: themeId,
      details: { updates: Object.keys(allowedUpdates) },
      timestamp: new Date(),
    });

    res.status(200).json({ 
      success: true, 
      message: 'Theme updated successfully' 
    });
  } catch (error: any) {
    console.error('Update theme error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
