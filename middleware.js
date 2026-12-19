import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { jwtKey } from './lib/secret';

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login' || pathname === '/api/admin/login') return NextResponse.next();
  const token = req.cookies.get('admin_token')?.value;
  try {
    const { payload } = await jwtVerify(token, jwtKey());
    if (payload.role !== 'admin') throw new Error('not admin');
    return NextResponse.next();
  } catch {
    if (pathname.startsWith('/api')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }
}
export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
