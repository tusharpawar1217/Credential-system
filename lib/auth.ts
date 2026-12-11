import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export interface UserPayload {
  userId: string;
  email: string;
  role: 'super_admin' | 'institution_admin' | 'coordinator' | 'admin';
  institutionId?: string; // null for super_admin / legacy admin, required for multi-tenant roles
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || typeof hash !== 'string' || !hash) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(password, hash);
}

export function signToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserPayload;
  } catch {
    return null;
  }
}

// Role-based authorization helpers
export function isSuperAdmin(user: UserPayload | null): boolean {
  return user?.role === 'super_admin';
}

export function isInstitutionAdmin(user: UserPayload | null): boolean {
  return user?.role === 'institution_admin';
}

export function isLegacyAdmin(user: UserPayload | null): boolean {
  return user?.role === 'admin' && !user?.institutionId;
}

export function canManageInstitution(user: UserPayload | null, institutionId: string): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return user.institutionId === institutionId && isInstitutionAdmin(user);
}

export function canAccessInstitutionData(user: UserPayload | null, institutionId: string): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  if (isLegacyAdmin(user)) return !institutionId || institutionId === 'inst_sppu_default';
  return user.institutionId === institutionId;
}
