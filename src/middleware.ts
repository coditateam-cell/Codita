// src/middleware.ts (Updated)
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value },
        set(name: string, value: string, options: CookieOptions) { response.cookies.set({ name, value, ...options }) },
        remove(name: string, options: CookieOptions) { response.cookies.set({ name, value: '', ...options }) },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();
  const { pathname } = request.nextUrl;

  // If user is logged in and trying to access the landing page, redirect to dashboard
  if (session && pathname === '/') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If user is logged out and trying to access protected app pages, redirect to login
  const protectedPaths = ['/dashboard', '/learn', '/practice', '/saved', '/test', '/profile', '/leaderboard'];
  if (!session && protectedPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // If user is logged in and is trying to access the login page, redirect to dashboard
  if (session && pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}

// This configures the middleware to run on all relevant paths
export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/learn/:path*',
    '/practice/:path*',
    '/saved/:path*',
    '/test/:path*',
    '/profile/:path*',
    '/leaderboard/:path*',
    '/login',
  ],
};