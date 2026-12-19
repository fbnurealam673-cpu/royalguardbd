import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAffiliate } from '@/lib/auth';
import { limited, ip } from '@/lib/limit';
import { createManualReferral } from '@/lib/affiliateServer';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (limited('refer:' + ip(req), 20)) return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  const t = await getAffiliate();
  const a = t && (await prisma.affiliate.findUnique({ where: { id: t.aid } }));
  if (!a || a.status !== 'active') return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const r = await createManualReferral(a, b.friendName, b.friendPhone);
  if (r.error) return NextResponse.json({ error: r.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
