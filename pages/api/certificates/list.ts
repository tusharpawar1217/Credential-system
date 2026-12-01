import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { page = '1', limit = '50', search, category, certificateType } = req.query;

    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    // Build query with institution filter
    const query: any = {};
    
    // Super admin can see all, others only their institution
    if (!isSuperAdmin(req.user)) {
      const institutionId = getUserInstitutionId(req);
      
      if (!institutionId) {
        return res.status(400).json({ error: 'No institution associated with user' });
      }
      
      query.institutionId = institutionId;
    } else if (req.query.institutionId) {
      // Super admin can filter by specific institution
      query.institutionId = req.query.institutionId;
    }
    
    // Add search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { eventName: { $regex: search, $options: 'i' } },
        { credentialId: { $regex: search, $options: 'i' } },
      ];
    }
    
    // Add category filter
    if (category) {
      query.category = category;
    }
    
    // Add certificate type filter
    if (certificateType) {
      query.certificateType = certificateType;
    }
    
    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    
    const certificates = await db
      .collection('certificates')
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .toArray();

    const total = await db.collection('certificates').countDocuments(query);

    res.status(200).json({ 
      certificates,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('List certificates error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

export default withAuth(handler);
