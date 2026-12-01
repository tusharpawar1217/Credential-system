import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/router';

interface RoleGuardProps {
  children: ReactNode;
  allowedRoles: Array<'super_admin' | 'institution_admin' | 'coordinator'>;
  fallback?: ReactNode;
  redirectTo?: string;
}

/**
 * RoleGuard Component
 * Conditionally renders children based on user role
 * 
 * Usage:
 * <RoleGuard allowedRoles={['super_admin', 'institution_admin']}>
 *   <AdminPanel />
 * </RoleGuard>
 */
export default function RoleGuard({ 
  children, 
  allowedRoles, 
  fallback = null,
  redirectTo 
}: RoleGuardProps) {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user role from localStorage or API
    const role = localStorage.getItem('userRole');
    setUserRole(role);
    setLoading(false);

    // Redirect if role not allowed
    if (role && !allowedRoles.includes(role as any) && redirectTo) {
      router.push(redirectTo);
    }
  }, [allowedRoles, redirectTo, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner" />
      </div>
    );
  }

  if (!userRole || !allowedRoles.includes(userRole as any)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Hook to get current user role
 */
export function useUserRole() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    setUserRole(role);
    setLoading(false);
  }, []);

  return { 
    userRole, 
    loading,
    isSuperAdmin: userRole === 'super_admin',
    isInstitutionAdmin: userRole === 'institution_admin',
    isCoordinator: userRole === 'coordinator',
  };
}

/**
 * Hook to check if user has specific permission
 */
export function usePermission() {
  const { userRole } = useUserRole();

  const hasPermission = (permission: string): boolean => {
    const rolePermissions = {
      super_admin: ['*'],
      institution_admin: [
        'create_certificates',
        'view_certificates',
        'delete_certificates',
        'manage_users',
        'manage_institution',
        'manage_themes',
        'view_analytics',
      ],
      coordinator: [
        'create_certificates',
        'view_certificates',
      ],
    };

    const userPermissions = rolePermissions[userRole as keyof typeof rolePermissions] || [];
    return userPermissions.includes('*') || userPermissions.includes(permission);
  };

  return { hasPermission };
}
