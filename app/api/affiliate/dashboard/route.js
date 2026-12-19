import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAffiliate } from '@/lib/auth';
import { dashboard } from '@/lib/affiliateServer';
export const dynamic = 'force-dynamic';

async function me() {
  const t = await getAffiliate();
  const a = t && (await prisma.affiliate.findUnique({ where: { id: t.aid } }));
  return a && a.status === 'active' ? a : null;
}

export async function GET() {
  const a = await me();
  if (!a) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  return NextResponse.json(await dashboard(a));
}

// save payout details
export async function PUT(req) {
  const a = await me();
  if (!a) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const method = ['bKash', 'Nagad', 'Bank account'].includes(b.method) ? b.method : '';
  const account = String(b.account || '').trim().slice(0, 160);
  if (!method) return NextResponse.json({ error: 'Choose bKash, Nagad or Bank account.' }, { status: 400 });
  if (method !== 'Bank account' && !/^01[3-9]\d{8}$/.test(account.replace(/[\s-]/g, ''))) return NextResponse.json({ error: `Enter a valid ${method} number (01XXXXXXXXX).` }, { status: 400 });
  if (method === 'Bank account' && account.length < 8) return NextResponse.json({ error: 'Write the bank name, branch, account name and number.' }, { status: 400 });
  await prisma.affiliate.update({ where: { id: a.id }, data: { payoutMethod: method, payoutAccount: account } });
  return NextResponse.json({ ok: true });
}
