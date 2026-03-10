import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { certificateId } = req.body;

    if (!certificateId) {
      return res.status(400).json({ error: 'Missing certificate ID' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Delete the certificate
    const result = await db.collection('certificates').deleteOne({
      _id: new ObjectId(certificateId)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.status(200).json({ success: true, message: 'Certificate deleted successfully' });
  } catch (error: any) {
    console.error('Delete certificate error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
