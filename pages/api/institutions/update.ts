import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canManageInstitution } from '@/lib/auth';

/**
 * PUT /api/institutions/update
 * Update institution details
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { institutionId, ...updates } = req.body;

    if (!institutionId) {
      return res.status(400).json({ error: 'Institution ID is required' });
    }

    // Check permission
    if (!canManageInstitution(req.user, institutionId)) {
      return res.status(403).json({ error: 'Forbidden: Cannot manage this institution' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check if institution exists
    const institution = await db.collection('institutions')
      .findOne({ institutionId });

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Prepare update object (only allow specific fields)
    const allowedUpdates: any = {
      updatedAt: new Date(),
    };

    // Basic info updates
    if (updates.name) allowedUpdates.name = updates.name;
    if (updates.email) allowedUpdates.email = updates.email;
    if (updates.phone) allowedUpdates.phone = updates.phone;
    if (updates.address) allowedUpdates.address = updates.address;
    if (updates.website !== undefined) allowedUpdates.website = updates.website;

    // Branding updates
    if (updates.branding) {
      allowedUpdates.branding = {
        ...institution.branding,
        ...updates.branding,
      };
    }

    // Default content updates
    if (updates.defaultContent) {
      allowedUpdates.defaultContent = {
        ...institution.defaultContent,
        ...updates.defaultContent,
      };
    }

    // Super admin can update subscription and status
    if (req.user.role === 'super_admin') {
      if (updates.subscriptionPlan) allowedUpdates.subscriptionPlan = updates.subscriptionPlan;
      if (updates.status) allowedUpdates.status = updates.status;
      if (updates.certificateQuota) allowedUpdates.certificateQuota = updates.certificateQuota;
    }

    // Update institution
    await db.collection('institutions').updateOne(
      { institutionId },
      { $set: allowedUpdates }
    );

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId,
      action: 'institution_updated',
      resource: 'institution',
      resourceId: institutionId,
      details: { updates: Object.keys(allowedUpdates) },
      timestamp: new Date(),
    });

    res.status(200).json({ 
      success: true, 
      message: 'Institution updated successfully' 
    });
  } catch (error: any) {
    console.error('Update institution error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
