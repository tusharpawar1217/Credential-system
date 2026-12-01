import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

// This endpoint only returns metadata + URLs — no PDF fetching server-side.
// The client builds the ZIP using jszip in the browser to avoid server timeouts.
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventName, downloadType } = req.body;

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    let query: any = {};
    
    // Add institution filter
    if (!isSuperAdmin(req.user)) {
      const institutionId = getUserInstitutionId(req);
      
      if (!institutionId) {
        return res.status(400).json({ error: 'No institution associated with user' });
      }
      
      query.institutionId = institutionId;
    }
    
    if (downloadType === 'event' && eventName) {
      query.eventName = eventName;
    } else if (downloadType === 'all') {
      // no additional filter, just institution filter
    } else {
      return res.status(400).json({ error: 'Invalid download type or missing event name' });
    }

    const certificates = await db.collection('certificates')
      .find(query, { projection: { credentialId: 1, name: 1, eventName: 1, grade: 1, certificateUrl: 1 } })
      .sort({ eventName: 1, grade: 1 })
      .toArray();

    if (certificates.length === 0) {
      return res.status(404).json({ error: 'No certificates found' });
    }

    const items = certificates
      .filter((c) => c.certificateUrl)
      .map((c) => ({
        credentialId: c.credentialId,
        name: c.name,
        eventName: c.eventName,
        grade: c.grade,
        url: c.certificateUrl,
        folder: (c.eventName as string).replace(/[/\\?%*:|"<>]/g, '-'),
        fileName: `${c.credentialId}_${(c.name as string).replace(/\s+/g, '_')}.pdf`,
      }));

    res.status(200).json({ total: items.length, items });
  } catch (error: any) {
    console.error('Bulk download error:', error);
    res.status(500).json({ error: 'Failed to fetch certificate list: ' + (error.message || '') });
  }
}

export default withAuth(handler);
