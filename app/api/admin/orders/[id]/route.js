import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { settleOrderReferrals } from '@/lib/affiliateServer';
const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export async function PUT(req, { params }) {
  const { status } = await req.json();
  if (!STATUSES.includes(status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  await prisma.order.update({ where: { id: Number(params.id) }, data: { status } });
  try { await settleOrderReferrals(Number(params.id), status); } catch (e) { console.error('referral:', e.message); }
  return NextResponse.json({ ok: true });
}

export async function DELETE(_, { params }) {
  await prisma.order.delete({ where: { id: Number(params.id) } });
  return NextResponse.json({ ok: true });
}
