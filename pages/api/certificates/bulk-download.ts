import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import JSZip from 'jszip';
import fetch from 'node-fetch';

export const config = {
  api: {
    responseLimit: false,
    bodyParser: true,
  },
};

// Fetch a single PDF with timeout
async function fetchPdf(url: string, timeoutMs = 8000): Promise<Buffer | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, { signal: controller.signal as any });
    clearTimeout(timer);
    if (!response.ok) return null;
    return response.buffer();
  } catch {
    return null;
  }
}

// Process in parallel batches
async function fetchInBatches(
  items: { url: string; folder: string; fileName: string }[],
  batchSize = 10
): Promise<{ folder: string; fileName: string; buffer: Buffer }[]> {
  const results: { folder: string; fileName: string; buffer: Buffer }[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const settled = await Promise.allSettled(
      batch.map(async (item) => {
        const buffer = await fetchPdf(item.url);
        return buffer ? { folder: item.folder, fileName: item.fileName, buffer } : null;
      })
    );
    for (const result of settled) {
      if (result.status === 'fulfilled' && result.value) {
        results.push(result.value);
      }
    }
  }

  return results;
}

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

    // Build fetch list
    const fetchList = certificates
      .filter((cert) => cert.certificateUrl)
      .map((cert) => ({
        url: cert.certificateUrl as string,
        folder: cert.eventName.replace(/[/\\?%*:|"<>]/g, '-'),
        fileName: `${cert.credentialId}_${cert.name.replace(/\s+/g, '_')}.pdf`,
      }));

    // Fetch all PDFs in parallel batches of 10
    const fetched = await fetchInBatches(fetchList, 10);

    if (fetched.length === 0) {
      return res.status(500).json({ error: 'Could not fetch any certificate files' });
    }

    // Build ZIP
    const zip = new JSZip();
    for (const { folder, fileName, buffer } of fetched) {
      zip.folder(folder)!.file(fileName, buffer);
    }

    const zipBuffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const zipName = downloadType === 'event'
      ? `${eventName.replace(/\s+/g, '_')}_certificates.zip`
      : 'all_certificates.zip';

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
    res.setHeader('Content-Length', zipBuffer.length);
    res.status(200).send(zipBuffer);
  } catch (error: any) {
    console.error('Bulk download error:', error);
    // Always return JSON for errors so frontend can parse them
    res.status(500).json({ error: 'Failed to prepare bulk download: ' + (error.message || 'Unknown error') });
  }
}
