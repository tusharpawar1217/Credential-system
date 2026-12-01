import type { NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { withSuperAdmin, AuthenticatedRequest } from '@/lib/api-middleware';
import { generateInstitutionId, generateSlug } from '@/lib/utils';

/**
 * POST /api/institutions/create
 * Create a new institution (Super Admin only)
 */
async function handler(req: AuthenticatedRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      name,
      email,
      phone,
      address,
      website,
      subscriptionPlan = 'free',
      certificateQuota = 100,
      primaryColor = '#17594A',
      accentColor = '#4FB09E',
    } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !address) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, email, phone, address' 
      });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check if institution with same email already exists
    const existingInstitution = await db.collection('institutions').findOne({ email });
    if (existingInstitution) {
      return res.status(409).json({ 
        error: 'Institution with this email already exists' 
      });
    }

    // Generate unique IDs
    const institutionId = generateInstitutionId();
    const slug = generateSlug(name);

    // Check if slug is unique
    const existingSlug = await db.collection('institutions').findOne({ slug });
    if (existingSlug) {
      // Append random string to make it unique
      const uniqueSlug = `${slug}-${Date.now().toString(36)}`;
      
      const newInstitution = {
        institutionId,
        name,
        slug: uniqueSlug,
        email,
        phone,
        address,
        website: website || null,
        subscriptionPlan,
        status: 'active',
        certificateQuota,
        certificatesUsed: 0,
        quotaResetDate: getNextMonthDate(),
        branding: {
          primaryColor,
          accentColor,
        },
        defaultContent: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: req.user.userId,
      };

      await db.collection('institutions').insertOne(newInstitution);

      // Create audit log
      await db.collection('audit_logs').insertOne({
        userId: req.user.userId,
        userEmail: req.user.email,
        action: 'institution_created',
        resource: 'institution',
        resourceId: institutionId,
        details: { name, email, slug: uniqueSlug },
        timestamp: new Date(),
      });

      return res.status(201).json({ 
        success: true, 
        institutionId,
        slug: uniqueSlug,
        message: 'Institution created successfully' 
      });
    }

    // Create institution
    const newInstitution = {
      institutionId,
      name,
      slug,
      email,
      phone,
      address,
      website: website || null,
      subscriptionPlan,
      status: 'active',
      certificateQuota,
      certificatesUsed: 0,
      quotaResetDate: getNextMonthDate(),
      branding: {
        primaryColor,
        accentColor,
      },
      defaultContent: {},
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: req.user.userId,
    };

    await db.collection('institutions').insertOne(newInstitution);

    // Create audit log
    await db.collection('audit_logs').insertOne({
      userId: req.user.userId,
      userEmail: req.user.email,
      action: 'institution_created',
      resource: 'institution',
      resourceId: institutionId,
      details: { name, email, slug },
      timestamp: new Date(),
    });

    res.status(201).json({ 
      success: true, 
      institutionId,
      slug,
      message: 'Institution created successfully' 
    });
  } catch (error: any) {
    console.error('Create institution error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
}

function getNextMonthDate(): Date {
  const date = new Date();
  date.setMonth(date.getMonth() + 1);
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date;
}

export default withSuperAdmin(handler);
