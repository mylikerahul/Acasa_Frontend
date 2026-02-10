// middleware.js
import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  console.log('🔐 [MIDDLEWARE] Checking:', pathname);

  // ==================== PUBLIC ROUTES ====================
  const publicRoutes = [
    '/',
    '/unauthorized',
    '/admin/login',
    '/login',
    '/api' // Allow all API routes
  ];

  // Check if path is public
  for (const route of publicRoutes) {
    if (pathname === route || pathname.startsWith(route + '/')) {
      console.log('✅ [MIDDLEWARE] Public route, allowing:', pathname);
      return NextResponse.next();
    }
  }

  // ==================== ADMIN ROUTES ====================
  const isAdminRoute = pathname.startsWith('/admin');
  
  if (isAdminRoute) {
    console.log('⚠️ [MIDDLEWARE] Admin route detected, but allowing (localStorage auth)');
    // Since we're using localStorage, middleware can't check it
    // Let the frontend handle the auth check
    return NextResponse.next();
  }

  // ==================== USER ROUTES ====================
  const isUserRoute = pathname.startsWith('/dashboard');
  
  if (isUserRoute) {
    console.log('⚠️ [MIDDLEWARE] User route detected, but allowing (localStorage auth)');
    return NextResponse.next();
  }

  // Default: allow
  return NextResponse.next();
}

export const config = {
  matcher: [],
};