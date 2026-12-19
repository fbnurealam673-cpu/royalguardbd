import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { limited, ip } from '@/lib/limit';
import { recordInquiryReferral, cleanCode, normPhone } from '@/lib/affiliateServer';

const TYPES = ['contact', 'project', 'meeting', 'support', 'career', 'affiliate'];

export async function POST(req) {
  if (limited('inq:' + ip(req), 8)) return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 });
  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill this hidden field
  const bad = (error) => NextResponse.json({ error }, { status: 400 });
  const type = TYPES.includes(b.type) ? b.type : 'contact';
  const name = String(b.name || '').trim().slice(0, 120);
  const phone = String(b.phone || '').trim().slice(0, 30);
  const email = String(b.email || '').trim().slice(0, 150);
  if (name.length < 2) return bad('Please enter your name.');
  if (!/^[0-9+\-\s()]{6,20}$/.test(phone)) return bad('Please enter a valid phone number.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad('Please enter a valid email address.');
  const message = String(b.message || '').trim().slice(0, 3000);
  if (type !== 'meeting' && message.length < 5) return bad('Please write a short message.');
  const row = await prisma.inquiry.create({
    data: {
      type, name, phone, email: email || null, message: message || null,
      subject: String(b.subject || '').trim().slice(0, 200) || null,
      preferredDate: String(b.preferredDate || '').trim().slice(0, 60) || null,
    },
  });
  if (['contact', 'project', 'meeting'].includes(type)) {
    const code = cleanCode(b.refCode) || cleanCode(req.cookies.get('aff_ref')?.value);
    if (code) { try { await recordInquiryReferral({ code, name, phone: normPhone(phone), inquiryId: row.id }); } catch (e) { console.error('referral:', e.message); } }
  }
  return NextResponse.json({ ok: true });
}
