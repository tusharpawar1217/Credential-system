import type { NextApiRequest, NextApiResponse } from 'next';
import type { Db } from 'mongodb';
import {
  verifyToken,
  UserPayload,
  isSuperAdmin,
  isLegacyAdmin,
  canAccessInstitutionData,
} from './auth';

export const DEFAULT_LEGACY_INSTITUTION_ID = 'inst_sppu_default';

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
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const user = verifyToken(token);

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    (req as AuthenticatedRequest).user = user;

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
    const institutionId = (req.query.institutionId || req.body?.institutionId) as string;

    if (!institutionId) {
      return res.status(400).json({ error: 'Institution ID is required' });
    }

    if (!canAccessInstitutionData(req.user, institutionId)) {
      return res.status(403).json({
        error: 'Forbidden: You do not have access to this institution',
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
    return ((req.query.institutionId || req.body?.institutionId) as string) || null;
  }

  return req.user.institutionId || null;
}

/**
 * Apply institution isolation filter to a MongoDB query without colliding with $or clauses.
 */
export function applyInstitutionScope(
  query: Record<string, any>,
  req: AuthenticatedRequest,
  requestedInstitutionId?: string
): { ok: true } | { ok: false; status: number; error: string } {
  if (isSuperAdmin(req.user)) {
    if (requestedInstitutionId) {
      query.institutionId = requestedInstitutionId;
    }
    return { ok: true };
  }

  if (isLegacyAdmin(req.user)) {
    query.$and = [
      ...(query.$and || []),
      {
        $or: [
          { institutionId: { $exists: false } },
          { institutionId: null },
          { institutionId: DEFAULT_LEGACY_INSTITUTION_ID },
        ],
      },
    ];
    return { ok: true };
  }

  const institutionId = getUserInstitutionId(req);
  if (!institutionId) {
    return { ok: false, status: 400, error: 'No institution associated with user' };
  }

  query.institutionId = institutionId;
  return { ok: true };
}

export function canAccessCertificate(
  user: UserPayload,
  certificateInstitutionId?: string | null
): boolean {
  if (isSuperAdmin(user)) return true;
  if (isLegacyAdmin(user)) {
    return (
      !certificateInstitutionId ||
      certificateInstitutionId === DEFAULT_LEGACY_INSTITUTION_ID
    );
  }
  return Boolean(user.institutionId && certificateInstitutionId === user.institutionId);
}

export async function resolveInstitutionForIssuance(
  db: Db,
  req: AuthenticatedRequest
): Promise<
  | { ok: true; institutionId: string | null; institution: any | null }
  | { ok: false; status: number; error: string }
> {
  const userInstitutionId = getUserInstitutionId(req);

  if (!userInstitutionId) {
    if (isLegacyAdmin(req.user)) {
      const legacyInstitution = await db
        .collection('institutions')
        .findOne({ institutionId: DEFAULT_LEGACY_INSTITUTION_ID });
      return {
        ok: true,
        institutionId: legacyInstitution ? DEFAULT_LEGACY_INSTITUTION_ID : null,
        institution: legacyInstitution || null,
      };
    }
    return { ok: false, status: 400, error: 'No institution associated with user' };
  }

  const institution = await db
    .collection('institutions')
    .findOne({ institutionId: userInstitutionId });

  if (!institution) {
    return { ok: false, status: 404, error: 'Institution not found' };
  }

  if (institution.status && institution.status !== 'active') {
    return { ok: false, status: 403, error: 'Institution is not active' };
  }

  return { ok: true, institutionId: userInstitutionId, institution };
}

export function getQuotaRemaining(institution: any): number | null {
  if (!institution) return null;
  const quota = institution.certificateQuota ?? institution.maxCertificates;
  if (typeof quota !== 'number') return null;
  const used = institution.certificatesUsed ?? institution.certificatesIssued ?? 0;
  return quota - used;
}
