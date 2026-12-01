import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withAuth, AuthenticatedRequest, getUserInstitutionId } from '@/lib/api-middleware';
import { isSuperAdmin } from '@/lib/auth';

async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventName, startDate, endDate, type = 'participants', category } = req.query;
    
    const client = await clientPromise;
    const db = client.db('dot-certificates');
    
    // Build filter query with institution isolation
    const filter: any = {};
    
    // Super admin can see all, others only their institution
    if (!isSuperAdmin(req.user)) {
      const institutionId = getUserInstitutionId(req);
      
      if (!institutionId) {
        return res.status(400).json({ error: 'No institution associated with user' });
      }
      
      filter.institutionId = institutionId;
    } else if (req.query.institutionId) {
      // Super admin can filter by specific institution
      filter.institutionId = req.query.institutionId;
    }
    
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
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate as string);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate as string);
      }
    }
    
    // Get total certificates count
    const totalCertificates = await db.collection('certificates').countDocuments(filter);
    
    // Get all unique event names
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
    
    // Get certificates by category
    const categoryStats = await db.collection('certificates').aggregate([
      { $match: filter },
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
    
    // Get monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const monthlyTrend = await db.collection('certificates').aggregate([
      {
        $match: {
          ...filter,
          createdAt: { $gte: sixMonthsAgo },
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]).toArray();
    
    let response: any = {
      totalCertificates,
      allEvents,
      eventStats: eventStats.map(item => ({
        eventName: type === 'organizers' && !item._id?.startsWith('Organizer -') 
          ? `Organizer - ${item._id}` 
          : item._id,
        count: item.count
      })),
      gradeStats: gradeStats.map(item => ({
        grade: item._id,
        count: item.count
      })),
      categoryStats: categoryStats.map(item => ({
        category: item._id,
        count: item.count
      })),
      monthlyTrend: monthlyTrend.map(item => ({
        year: item._id.year,
        month: item._id.month,
        count: item.count
      }))
    };

    // Add organizer-specific statistics
    if (type === 'organizers') {
      const organizerFilter = { ...filter };
      const totalOrganizerCertificates = totalCertificates;
      
      // Get organizer role statistics
      const organizerRoleStats = await db.collection('certificates').aggregate([
        { $match: organizerFilter },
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
    
    // Add institution info for super admin
    if (isSuperAdmin(req.user) && !req.query.institutionId) {
      // Get institution-wise certificate count
      const institutionStats = await db.collection('certificates').aggregate([
        { $match: { institutionId: { $exists: true } } },
        {
          $group: {
            _id: '$institutionId',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 10
        }
      ]).toArray();
      
      // Get institution names
      const institutionIds = institutionStats.map(s => s._id);
      const institutions = await db.collection('institutions')
        .find({ institutionId: { $in: institutionIds } })
        .project({ institutionId: 1, name: 1 })
        .toArray();
      
      const institutionMap = new Map(institutions.map(i => [i.institutionId, i.name]));
      
      response.topInstitutions = institutionStats.map(item => ({
        institutionId: item._id,
        institutionName: institutionMap.get(item._id) || 'Unknown',
        count: item.count
      }));
    }

    res.status(200).json(response);
  } catch (error: any) {
    console.error('Statistics error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
}

export default withAuth(handler);
