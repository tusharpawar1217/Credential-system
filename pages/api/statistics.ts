import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    // Get total certificates count
    const totalCertificates = await db.collection('certificates').countDocuments();
    
    // Get certificates by event
    const eventStats = await db.collection('certificates').aggregate([
      {
        $group: {
          _id: '$eventName',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]).toArray();
    
    // Get certificates by grade
    const gradeStats = await db.collection('certificates').aggregate([
      {
        $group: {
          _id: '$grade',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]).toArray();
    
    // Get recent certificates (last 10)
    const recentCertificates = await db.collection('certificates')
      .find({}, { projection: { name: 1, eventName: 1, issueDate: 1, _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    res.status(200).json({
      totalCertificates,
      eventStats: eventStats.map(item => ({
        eventName: item._id,
        count: item.count
      })),
      gradeStats: gradeStats.map(item => ({
        grade: item._id,
        count: item.count
      })),
      recentCertificates
    });
  } catch (error: any) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
}
