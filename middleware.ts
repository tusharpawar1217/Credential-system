import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTokenEdge } from './lib/edge-auth';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Public routes - no authentication required
  const publicRoutes = [
    '/login',
    '/',
    '/signup',
    '/verify',
    '/maintenance',
    '/api/auth/login',
    '/api/institutions/register',
    '/api/platform-stats',
    '/api/health',
    '/api/certificates/log-verification',
  ];

  // Public patterns (regex-based)
  const publicPatterns = [
    /^\/verify\/.+/,
    /^\/api\/certificates\/download\/.+/,
  ];

  // Check if route is public
  const isPublicRoute =
    publicRoutes.includes(pathname) ||
    publicPatterns.some((pattern) => pattern.test(pathname));

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Protected routes - require authentication
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/certificates') ||
    pathname.startsWith('/statistics') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/super-admin') ||
    pathname.startsWith('/institution-admin') ||
    pathname.startsWith('/api/')
  ) {
    if (!token) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Verify token in Edge Runtime using Web Crypto API
    const user = await verifyTokenEdge(token);

    if (!user) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }
      // Clear invalid token
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('token');
      return response;
    }

    // Super Admin routes
    if (pathname.startsWith('/super-admin')) {
      if (user.role !== 'super_admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    // Institution Admin routes
    if (pathname.startsWith('/institution-admin')) {
      if (user.role !== 'institution_admin' && user.role !== 'super_admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
