import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { limited, ip } from '@/lib/limit';
import { signAdmin } from '@/lib/auth';

export async function POST(req) {
  if (limited('login:' + ip(req), 10)) return NextResponse.json({ error: 'অনেকবার চেষ্টা হয়েছে, ১০ মিনিট পরে আসুন' }, { status: 429 });
  const { email, password } = await req.json();
  const admin = await prisma.admin.findUnique({ where: { email: String(email || '').trim() } });
  if (!admin || !(await bcrypt.compare(String(password || ''), admin.password))) {
    return NextResponse.json({ error: 'Email বা Password ভুল' }, { status: 401 });
  }
  const token = await signAdmin({ id: admin.id, email: admin.email });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('admin_token', token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7,
    secure: process.env.COOKIE_SECURE === 'true',
  });
  return res;
}
