import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    const certificates = await db
      .collection('certificates')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({ certificates });
  } catch (error: any) {
    console.error('List certificates error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
