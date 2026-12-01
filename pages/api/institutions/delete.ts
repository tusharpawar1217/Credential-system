import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withSuperAdmin, AuthenticatedRequest } from '@/lib/api-middleware';

/**
 * DELETE /api/institutions/delete
 * Delete an institution (Super Admin only)
 * This is a soft delete - sets status to 'cancelled'
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { institutionId } = req.body;

    if (!institutionId) {
      return res.status(400).json({ error: 'Institution ID is required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check if institution exists
    const institution = await db.collection('institutions')
      .findOne({ institutionId });

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Soft delete - update status to cancelled
    await db.collection('institutions').updateOne(
      { institutionId },
      { 
        $set: { 
          status: 'cancelled',
          updatedAt: new Date(),
        } 
      }
    );

    // Deactivate all users of this institution
    await db.collection('users').updateMany(
      { institutionId },
      { 
        $set: { 
          status: 'inactive',
          updatedAt: new Date(),
        } 
      }
    );

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      action: 'institution_deleted',
      resource: 'institution',
      resourceId: institutionId,
      details: { name: institution.name },
      timestamp: new Date(),
    });

    res.status(200).json({ 
      success: true, 
      message: 'Institution deleted successfully' 
    });
  } catch (error: any) {
    console.error('Delete institution error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withSuperAdmin(handler);
