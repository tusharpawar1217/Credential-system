import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { verifyPassword, signToken } from '@/lib/auth';
import { serialize } from 'cookie';
import { handleApiError } from '@/lib/error-handler';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  console.log('Login attempt received');

  try {
    const { email, password } = req.body;
    console.log('Email:', email);

    const client = await clientPromise;
    console.log('MongoDB connected');
    
    const db = client.db('dot-certificates');
    
    const user = await db.collection('users').findOne({ email });
    console.log('User found:', !!user);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user is active (backward compatibility: missing status = active)
    if (user.status && user.status !== 'active') {
      return res.status(403).json({ error: 'Account is inactive. Please contact your administrator.' });
    }

    // Check institution status (if user has institutionId)
    if (user.institutionId) {
      const institution = await db.collection('institutions').findOne({ 
        institutionId: user.institutionId 
      });

      if (!institution) {
        // Institution not found - this is OK for legacy users, skip institution check
        console.log('Institution not found for user, treating as legacy user');
      } else if (institution.status && institution.status !== 'active') {
        // Institution exists but is not active
        return res.status(403).json({ 
          error: `Institution is ${institution.status}. Please contact support.` 
        });
      }
    }

    const isValid = await verifyPassword(password, user.password);
    console.log('Password valid:', isValid);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('About to update last login for user:', user.email);

    // Update last login
    await db.collection('users').updateOne(
      { _id: user._id },
      { 
        $set: { 
          lastLogin: new Date() 
        } 
      }
    );

    console.log('Last login updated, generating token...');

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      institutionId: user.institutionId || undefined,
    });

    console.log('Token generated, setting cookie...');

    res.setHeader(
      'Set-Cookie',
      serialize('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax', // Changed from 'strict' for better compatibility
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      })
    );

    console.log('Cookie set, returning success response...');

    res.status(200).json({ 
      success: true, 
      role: user.role,
      institutionId: user.institutionId || null,
      firstName: user.firstName,
      lastName: user.lastName,
    });
    
    console.log('Login successful for:', user.email);
  } catch (error: any) {
    console.error('Login error:', error);
    return handleApiError(error, res);
  }
}
