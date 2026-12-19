import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getAffiliate, signAffiliate } from '@/lib/auth';
import { limited, ip } from '@/lib/limit';
import { KINDS } from '@/lib/affiliate';
import { normPhone, createManualReferral } from '@/lib/affiliateServer';
export const dynamic = 'force-dynamic';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => 'SL' + Array.from({ length: 5 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');

export async function GET() {
  const me = await getAffiliate();
  const a = me && (await prisma.affiliate.findUnique({ where: { id: me.aid } }));
  return NextResponse.json({ user: a && a.status === 'active' ? { name: a.name, code: a.code } : null });
}

export async function POST(req) {
  if (limited('aff:' + ip(req), 12)) return fail('Too many attempts. Please try again in a few minutes.', 429);
  let b;
  try { b = await req.json(); } catch { return fail('Invalid request'); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const phone = normPhone(b.phone);
  const password = String(b.password || '');
  if (!/^01[3-9]\d{8}$/.test(phone)) return fail('Please enter a valid mobile number (01XXX XXXXXX).');

  let a;
  if (b.mode === 'register') {
    const name = String(b.name || '').trim().slice(0, 80);
    const email = String(b.email || '').trim().slice(0, 150);
    const area = String(b.area || '').trim().slice(0, 80);
    const kind = KINDS.includes(b.kind) ? b.kind : '';
    if (name.length < 2) return fail('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter a valid email address.');
    if (password.length < 8) return fail('Password must be at least 8 characters.');
    if (area.length < 2) return fail('Please tell us your area or city.');
    if (!kind) return fail('Please choose what describes you best.');
    if (!b.agree) return fail('Please confirm you are 18 or older and agree to the programme terms.');
    if (await prisma.affiliate.findUnique({ where: { phone } })) return fail('An account with this mobile number already exists. Please log in.');
    const hash = await bcrypt.hash(password, 10);
    for (let i = 0; i < 6 && !a; i++) {
      try { a = await prisma.affiliate.create({ data: { name, email, phone, password: hash, area, kind, code: makeCode() } }); }
      catch (e) { if (i === 5 || !String(e.code || e.message).includes('P2002')) throw e; } // retry only on a duplicate code
    }
    // optional: "I want to refer someone now"
    if (b.referNow) await createManualReferral(a, b.friendName, b.friendPhone).catch(() => {});
  } else {
    a = await prisma.affiliate.findUnique({ where: { phone } });
    if (!a || !(await bcrypt.compare(password, a.password))) return fail('Mobile number or password is wrong.', 401);
    if (a.status !== 'active') return fail('This account is paused. Please contact us.', 403);
  }
  const res = NextResponse.json({ user: { name: a.name, code: a.code } });
  res.cookies.set('affiliate_token', await signAffiliate(a), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 2592000, secure: process.env.COOKIE_SECURE === 'true' });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete('affiliate_token');
  return res;
}
