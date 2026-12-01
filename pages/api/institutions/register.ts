import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

// PUBLIC endpoint for institution self-registration
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      institutionName,
      email,
      phone,
      contactPerson,
      password
    } = req.body;

    // Validate required fields
    if (!institutionName || !email || !contactPerson || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Check if email already exists
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const existingInst = await db.collection('institutions').findOne({ email });
    if (existingInst) {
      return res.status(409).json({ error: 'Institution email already registered' });
    }

    // Generate institution ID
    const institutionId = `inst_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create institution
    await db.collection('institutions').insertOne({
      institutionId,
      name: institutionName,
      email,
      phone: phone || '',
      status: 'active',
      subscriptionPlan: 'free',
      maxCertificates: 1000,
      certificatesIssued: 0,
      address: {
        street: '',
        city: '',
        state: '',
        country: '',
        zipCode: ''
      },
      branding: {
        primaryColor: '#0099FF',
        secondaryColor: '#00CCFF'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin user
    await db.collection('users').insertOne({
      email,
      password: hashedPassword,
      firstName: contactPerson.split(' ')[0] || contactPerson,
      lastName: contactPerson.split(' ').slice(1).join(' ') || '',
      role: 'institution_admin',
      institutionId,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Institution registered successfully',
      institutionId
    });

  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
}
