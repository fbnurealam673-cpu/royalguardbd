import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getCustomer, signCustomer } from '@/lib/auth';
export const dynamic = 'force-dynamic';

const tries = new Map(); // phone -> { n, t }
const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function GET() {
  const me = await getCustomer();
  const c = me && (await prisma.customer.findUnique({ where: { id: me.cid } }));
  return NextResponse.json({ user: c ? { name: c.name } : null });
}

export async function POST(req) {
  const b = await req.json();
  const phone = String(b.phone || '').trim();
  const password = String(b.password || '');
  if (!/^01[3-9]\d{8}$/.test(phone)) return fail('সঠিক মোবাইল নম্বর দিন');
  if (password.length < 6) return fail('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
  const t = tries.get(phone);
  const n = t && Date.now() - t.t < 600000 ? t.n : 0;
  if (n >= 8) return fail('অনেকবার চেষ্টা হয়েছে, ১০ মিনিট পরে আসুন', 429);

  let c = await prisma.customer.findUnique({ where: { phone } });
  if (b.mode === 'register') {
    const name = String(b.name || '').trim().slice(0, 80);
    if (name.length < 2) return fail('আপনার নাম লিখুন');
    if (c) return fail('এই নম্বরে অ্যাকাউন্ট আছে, লগইন করুন');
    c = await prisma.customer.create({ data: { name, phone, password: await bcrypt.hash(password, 10) } });
  } else if (!c || !(await bcrypt.compare(password, c.password))) {
    tries.set(phone, { n: n + 1, t: Date.now() });
    return fail('নম্বর বা পাসওয়ার্ড ভুল', 401);
  }
  tries.delete(phone);
  const res = NextResponse.json({ user: { name: c.name } });
  res.cookies.set('customer_token', await signCustomer(c), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 2592000, secure: process.env.COOKIE_SECURE === 'true' });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete('customer_token');
  return res;
}
