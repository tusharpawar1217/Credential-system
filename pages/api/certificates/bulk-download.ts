import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventName, downloadType } = req.body;

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Build query based on download type
    let query: any = {};
    
    if (downloadType === 'event' && eventName) {
      query.eventName = eventName;
    } else if (downloadType === 'all') {
      // No filter - get all certificates
    } else {
      return res.status(400).json({ error: 'Invalid download type or missing event name' });
    }

    // Get all matching certificates
    const certificates = await db.collection('certificates')
      .find(query)
      .sort({ issueDate: -1 })
      .toArray();

    if (certificates.length === 0) {
      return res.status(404).json({ error: 'No certificates found' });
    }

    // Get download URLs from Supabase
    const downloadLinks = await Promise.all(
      certificates.map(async (cert) => {
        try {
          const { data } = supabase.storage
            .from('certificates')
            .getPublicUrl(cert.pdfPath);

          return {
            credentialId: cert.credentialId,
            name: cert.name,
            eventName: cert.eventName,
            grade: cert.grade,
            downloadUrl: data.publicUrl,
            issueDate: cert.issueDate
          };
        } catch (error) {
          console.error(`Error getting URL for ${cert.credentialId}:`, error);
          return null;
        }
      })
    );

    // Filter out any failed URLs
    const validLinks = downloadLinks.filter(link => link !== null);

    res.status(200).json({
      total: validLinks.length,
      certificates: validLinks
    });
  } catch (error: any) {
    console.error('Bulk download error:', error);
    res.status(500).json({ error: 'Failed to prepare bulk download' });
  }
}
