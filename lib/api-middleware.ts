import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyToken, UserPayload, isSuperAdmin, canAccessInstitutionData } from './auth';

export interface AuthenticatedRequest extends NextApiRequest {
  user: UserPayload;
}

export type ApiHandler<T = any> = (
  req: AuthenticatedRequest,
  res: NextApiResponse<T>
) => Promise<void> | void;

/**
 * Middleware to verify JWT token and attach user to request
 */
export function withAuth(handler: ApiHandler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // Extract token from cookie
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    // Verify token
    const user = verifyToken(token);

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    // Attach user to request
    (req as AuthenticatedRequest).user = user;

    // Call the actual handler
    return handler(req as AuthenticatedRequest, res);
  };
}

/**
 * Middleware to ensure user is super admin
 */
export function withSuperAdmin(handler: ApiHandler) {
  return withAuth(async (req: AuthenticatedRequest, res: NextApiResponse) => {
    if (!isSuperAdmin(req.user)) {
      return res.status(403).json({ error: 'Forbidden: Super admin access required' });
    }

    return handler(req, res);
  });
}

/**
 * Middleware to ensure user can access institution data
 * Extracts institutionId from query or body
 */
export function withInstitutionAccess(handler: ApiHandler) {
  return withAuth(async (req: AuthenticatedRequest, res: NextApiResponse) => {
    // Extract institutionId from query or body
    const institutionId = (req.query.institutionId || req.body?.institutionId) as string;

    if (!institutionId) {
      return res.status(400).json({ error: 'Institution ID is required' });
    }

    // Check access
    if (!canAccessInstitutionData(req.user, institutionId)) {
      return res.status(403).json({ 
        error: 'Forbidden: You do not have access to this institution' 
      });
    }

    return handler(req, res);
  });
}

/**
 * Get institution ID for the current user
 * - Super admin: returns institutionId from query/body (required)
 * - Others: returns their own institutionId
 */
export function getUserInstitutionId(req: AuthenticatedRequest): string | null {
  if (isSuperAdmin(req.user)) {
    // Super admin must specify institutionId
    return (req.query.institutionId || req.body?.institutionId) as string || null;
  }
  
  // Other users use their own institutionId
  return req.user.institutionId || null;
}
