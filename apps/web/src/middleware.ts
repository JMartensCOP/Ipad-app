import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Allow public access to login page
  if (request.nextUrl.pathname === '/login') {
    return NextResponse.next();
  }

  // For other pages, check auth in the component itself
  // (client-side auth check is handled in Layout/useAuth)
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

