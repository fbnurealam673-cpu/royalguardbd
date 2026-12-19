import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSettings, DEFAULTS } from '@/lib/settings';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getSettings());
}

const CHECK = {
  gaId: [/^G-[A-Z0-9]{4,}$/, 'GA4 Measurement ID ঠিক নয় (G-XXXXXXXXXX ফরম্যাট)'],
  gtmId: [/^GTM-[A-Z0-9]{4,}$/, 'GTM ID ঠিক নয় (GTM-XXXXXXX ফরম্যাট)'],
  fbPixelId: [/^\d{8,20}$/, 'Facebook Pixel ID শুধু সংখ্যা হবে'],
  tiktokPixelId: [/^[A-Z0-9]{8,30}$/, 'TikTok Pixel ID ঠিক নয় (বড় হাতের অক্ষর ও সংখ্যা)'],
  gscVerify: [/^[A-Za-z0-9_-]{10,100}$/, 'Search Console কোড শুধু content="..." এর ভেতরের অংশ দিন'],
  bingVerify: [/^[A-Za-z0-9_-]{10,100}$/, 'Bing কোড ঠিক নয়'],
  fbDomainVerify: [/^[A-Za-z0-9_-]{10,100}$/, 'Meta domain verification কোড শুধু content="..." এর ভেতরের অংশ দিন'],
  siteUrl: [/^https?:\/\/[^\s/]+(\/)?$/, 'Website URL এভাবে দিন: https://yourdomain.com'],
};

export async function PUT(req) {
  const body = await req.json();
  for (const [k, [re, msg]] of Object.entries(CHECK)) {
    if (body[k] === undefined) continue;
    body[k] = String(body[k]).trim();
    if (k === 'gaId' || k === 'gtmId' || k === 'tiktokPixelId') body[k] = body[k].toUpperCase();
    if (body[k] && !re.test(body[k])) return NextResponse.json({ error: msg }, { status: 400 });
  }
  if (body.heroMode !== undefined && !['auto', 'slider', 'text'].includes(body.heroMode)) body.heroMode = 'auto';
  if (body.heroInterval !== undefined) {
    const n = Number(body.heroInterval);
    body.heroInterval = String(Number.isFinite(n) ? Math.min(30, Math.max(0, Math.round(n))) : 5);
  }
  for (const key of Object.keys(DEFAULTS)) {
    if (body[key] === undefined) continue;
    const value = String(body[key]);
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  return NextResponse.json({ ok: true });
}
