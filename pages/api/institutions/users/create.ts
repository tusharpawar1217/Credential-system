import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest } from '@/lib/api-middleware';
import { canManageInstitution, hashPassword } from '@/lib/auth';

/**
 * POST /api/institutions/users/create
 * Create a new user for an institution
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      institutionId,
      email,
      password,
      firstName,
      lastName,
      phone,
      role = 'coordinator', // 'institution_admin' or 'coordinator'
    } = req.body;

    // Validate required fields
    if (!institutionId || !email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        error: 'Missing required fields: institutionId, email, password, firstName, lastName' 
      });
    }

    // Validate role
    if (!['institution_admin', 'coordinator'].includes(role)) {
      return res.status(400).json({ 
        error: 'Invalid role. Must be institution_admin or coordinator' 
      });
    }

    // Check permission
    if (!canManageInstitution(req.user, institutionId)) {
      return res.status(403).json({ 
        error: 'Forbidden: Cannot manage users for this institution' 
      });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check if institution exists
    const institution = await db.collection('institutions')
      .findOne({ institutionId });

    if (!institution) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    // Check if user already exists
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(409).json({ 
        error: 'User with this email already exists' 
      });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const newUser = {
      email,
      password: hashedPassword,
      role,
      institutionId,
      firstName,
      lastName,
      phone: phone || null,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: req.user.userId,
    };

    const result = await db.collection('users').insertOne(newUser);

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      institutionId,
      action: 'user_created',
      resource: 'user',
      resourceId: result.insertedId.toString(),
      details: { email, role, firstName, lastName },
      timestamp: new Date(),
    });

    res.status(201).json({ 
      success: true, 
      userId: result.insertedId.toString(),
      message: 'User created successfully' 
    });
  } catch (error: any) {
    console.error('Create user error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
