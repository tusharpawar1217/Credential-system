import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import JSZip from 'jszip';
import fetch from 'node-fetch';

export const config = {
  api: { responseLimit: false },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventName, downloadType } = req.body;

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    let query: any = {};
    if (downloadType === 'event' && eventName) {
      query.eventName = eventName;
    } else if (downloadType === 'all') {
      // no filter
    } else {
      return res.status(400).json({ error: 'Invalid download type or missing event name' });
    }

    const certificates = await db.collection('certificates')
      .find(query)
      .sort({ eventName: 1, grade: 1 })
      .toArray();

    if (certificates.length === 0) {
      return res.status(404).json({ error: 'No certificates found' });
    }

    const zip = new JSZip();

    // Build event-wise folder structure inside ZIP
    for (const cert of certificates) {
      if (!cert.certificateUrl) continue;

      // Sanitize folder/file names
      const folderName = cert.eventName.replace(/[/\\?%*:|"<>]/g, '-');
      const fileName = `${cert.credentialId}_${cert.name.replace(/\s+/g, '_')}.pdf`;

      try {
        const response = await fetch(cert.certificateUrl);
        if (!response.ok) continue;
        const buffer = await response.buffer();
        zip.folder(folderName)!.file(fileName, buffer);
      } catch {
        // skip files that fail to fetch
      }
    }

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });

    const zipName = downloadType === 'event'
      ? `${eventName.replace(/\s+/g, '_')}_certificates.zip`
      : 'all_certificates.zip';

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
    res.setHeader('Content-Length', zipBuffer.length);
    res.status(200).send(zipBuffer);
  } catch (error: any) {
    console.error('Bulk download error:', error);
    res.status(500).json({ error: 'Failed to prepare bulk download' });
  }
}
