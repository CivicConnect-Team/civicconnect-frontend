import { NextResponse } from 'next/server';

export function middleware(request) {
  // Redirect root path to /home
  if (request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/home', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
