import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { searchField, searchValue } = req.body;

    if (!searchField || !searchValue) {
      return res.status(400).json({ error: 'Search field and value are required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Build search query based on field
    const query: any = {};
    
    // Add institution filter
    if (!isSuperAdmin(req.user)) {
      const institutionId = getUserInstitutionId(req);
      
      if (!institutionId) {
        return res.status(400).json({ error: 'No institution associated with user' });
      }
      
      query.institutionId = institutionId;
    }
    
    if (searchField === 'name') {
      query.name = { $regex: searchValue, $options: 'i' };
    } else if (searchField === 'email') {
      query.email = { $regex: searchValue, $options: 'i' };
    } else if (searchField === 'eventName') {
      query.eventName = { $regex: searchValue, $options: 'i' };
    } else if (searchField === 'grade') {
      query.grade = { $regex: searchValue, $options: 'i' };
    } else if (searchField === 'credentialId') {
      query.credentialId = searchValue;
    }

    // Find all matching certificates
    const certificates = await db.collection('certificates')
      .find(query)
      .sort({ issueDate: -1 })
      .toArray();

    // Group by potential duplicates (same name + event + grade)
    const duplicateGroups: any = {};
    
    certificates.forEach(cert => {
      const key = `${cert.name}_${cert.eventName}_${cert.grade}`.toLowerCase();
      if (!duplicateGroups[key]) {
        duplicateGroups[key] = [];
      }
      duplicateGroups[key].push({
        _id: cert._id.toString(),
        credentialId: cert.credentialId,
        name: cert.name,
        email: cert.email,
        eventName: cert.eventName,
        grade: cert.grade,
        category: cert.category,
        certificateType: cert.certificateType,
        issueDate: cert.issueDate,
        isOrganizer: cert.isOrganizer || false
      });
    });

    // Filter to only show groups with duplicates
    const duplicates = Object.values(duplicateGroups).filter((group: any) => group.length > 1);

    res.status(200).json({
      total: certificates.length,
      duplicateGroups: duplicates,
      allResults: certificates.map(cert => ({
        _id: cert._id.toString(),
        credentialId: cert.credentialId,
        name: cert.name,
        email: cert.email,
        eventName: cert.eventName,
        grade: cert.grade,
        category: cert.category,
        certificateType: cert.certificateType,
        issueDate: cert.issueDate,
        isOrganizer: cert.isOrganizer || false
      }))
    });
  } catch (error: any) {
    console.error('Duplicate search error:', error);
    res.status(500).json({ error: 'Failed to search for duplicates' });
  }
}

export default withAuth(handler);
