import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventName, startDate, endDate } = req.query;
    
    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    // Build filter query
    const filter: any = {};
    
    if (eventName && eventName !== 'all') {
      filter.eventName = eventName;
    }
    
    if (startDate || endDate) {
      filter.issueDate = {};
      if (startDate) {
        filter.issueDate.$gte = startDate;
      }
      if (endDate) {
        filter.issueDate.$lte = endDate;
      }
    }
    
    // Get total certificates count
    const totalCertificates = await db.collection('certificates').countDocuments(filter);
    
    // Get all unique event names for filter dropdown
    const allEvents = await db.collection('certificates').distinct('eventName');
    
    // Get certificates by event
    const eventStats = await db.collection('certificates').aggregate([
      { $match: filter },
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
      { $match: filter },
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
    
    // Get date range statistics
    const dateStats = await db.collection('certificates').aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$issueDate',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]).toArray();

    res.status(200).json({
      totalCertificates,
      allEvents,
      eventStats: eventStats.map(item => ({
        eventName: item._id,
        count: item.count
      })),
      gradeStats: gradeStats.map(item => ({
        grade: item._id,
        count: item.count
      })),
      dateStats: dateStats.map(item => ({
        date: item._id,
        count: item.count
      }))
    });
  } catch (error: any) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
}
