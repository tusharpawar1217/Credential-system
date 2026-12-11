import type { NextApiRequest, NextApiResponse } from 'next';
import clientPromise from '@/lib/mongodb';
import { verifyPassword, signToken } from '@/lib/auth';
import { serialize } from 'cookie';
import { handleApiError } from '@/lib/error-handler';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawEmail || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const client = await clientPromise;
    const db = client.db('dot-certificates');

    // Exact match first, then case-insensitive fallback for legacy/mixed-case emails
    let user = await db.collection('users').findOne({ email: rawEmail });
    if (!user) {
      user = await db.collection('users').findOne({
        email: { $regex: new RegExp(`^${escapeRegex(rawEmail)}$`, 'i') },
      });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user is active (backward compatibility: missing status = active)
    if (user.status && user.status !== 'active') {
      return res.status(403).json({ error: 'Account is inactive. Please contact your administrator.' });
    }

    // Check institution status (if user has institutionId)
    let institutionName: string | null = null;
    if (user.institutionId) {
      const institution = await db.collection('institutions').findOne({
        institutionId: user.institutionId,
      });

      if (institution) {
        institutionName = institution.name || null;
        if (institution.status && institution.status !== 'active') {
          return res.status(403).json({
            error: `Institution is ${institution.status}. Please contact support.`,
          });
        }
      }
    }

    const isValid = await verifyPassword(password, user.password);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db.collection('users').updateOne(
      { _id: user._id },
      {
        $set: {
          lastLogin: new Date(),
        },
      }
    );

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      institutionId: user.institutionId || undefined,
    });

    res.setHeader(
      'Set-Cookie',
      serialize('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      })
    );

    res.status(200).json({
      success: true,
      role: user.role,
      institutionId: user.institutionId || null,
      institutionName,
      firstName: user.firstName,
      lastName: user.lastName,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return handleApiError(error, res);
  }
}
