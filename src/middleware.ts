import { NextResponse, type NextRequest } from 'next/server';

/**
 * Fast gate for the admin area. This only checks that a session cookie exists;
 * the admin layout and every admin API route still verify the database session,
 * expiry, and ADMIN role. It exists so logged-out staff never hit the database
 * just to be redirected.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();

  const token = request.cookies.get('bb_admin')?.value;
  if (token) return NextResponse.next();

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/admin/login';
  loginUrl.search = '';
  loginUrl.searchParams.set('next', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
