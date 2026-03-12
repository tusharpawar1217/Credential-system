import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventName, startDate, endDate, type = 'participants' } = req.query;
    
    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    // Build filter query
    const filter: any = {};
    
    // Filter by certificate type (participants vs organizers)
    if (type === 'organizers') {
      filter.isOrganizer = true;
    } else {
      filter.$or = [
        { isOrganizer: { $exists: false } },
        { isOrganizer: false }
      ];
    }
    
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
    const allEvents = await db.collection('certificates').distinct('eventName', filter);
    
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
    
    // Get certificates by grade/role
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
    
    let response: any = {
      totalCertificates,
      allEvents,
      eventStats: eventStats.map(item => ({
        eventName: type === 'organizers' && !item._id.startsWith('Organizer -') 
          ? `Organizer - ${item._id}` 
          : item._id,
        count: item.count
      })),
      gradeStats: gradeStats.map(item => ({
        grade: item._id,
        count: item.count
      }))
    };

    // Add organizer-specific statistics
    if (type === 'organizers') {
      // Use the same filter as above for organizer certificates
      const organizerFilter = { ...filter }; // This already includes isOrganizer: true and other filters
      
      // Get organizer certificates count (this should be the same as totalCertificates for organizer tab)
      const totalOrganizerCertificates = totalCertificates;
      
      // Get organizer role statistics
      const organizerRoleStats = await db.collection('certificates').aggregate([
        { $match: organizerFilter },
        {
          $group: {
            _id: '$grade', // Role is stored in grade field for organizers
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]).toArray();

      // Get organizer category statistics
      const organizerCategoryStats = await db.collection('certificates').aggregate([
        { $match: organizerFilter },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]).toArray();

      response.totalOrganizerCertificates = totalOrganizerCertificates;
      response.organizerRoleStats = organizerRoleStats.map(item => ({
        role: item._id,
        count: item.count
      }));
      response.organizerCategoryStats = organizerCategoryStats.map(item => ({
        category: item._id,
        count: item.count
      }));
    }

    res.status(200).json(response);
  } catch (error: any) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
}
