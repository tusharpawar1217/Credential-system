import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';

// Public endpoint for certificate verification and download
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid credential ID' });
    }

    // Get certificate from database
    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    const certificate = await db.collection('certificates').findOne(
      { credentialId: id },
      { projection: { certificateUrl: 1, institutionId: 1 } }
    );

    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    // Fetch the PDF from Supabase
    const response = await fetch(certificate.certificateUrl);
    
    if (!response.ok) {
      throw new Error('Failed to fetch certificate');
    }

    const pdfBuffer = await response.arrayBuffer();

    // Track download (async, don't block response)
    db.collection('certificates').updateOne(
      { credentialId: id },
      { 
        $inc: { downloadCount: 1 },
        $set: { lastDownloadedAt: new Date() }
      }
    ).catch(err => console.error('Failed to track download:', err));

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${id}.pdf"`);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    
    // Send the PDF
    res.send(Buffer.from(pdfBuffer));
  } catch (error: any) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Failed to download certificate' });
  }
}
