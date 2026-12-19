import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getAdmin } from '@/lib/auth';

export async function POST(req) {
  const me = await getAdmin();
  const { current, next } = await req.json();
  if (!me || !next || String(next).length < 6) return NextResponse.json({ error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে' }, { status: 400 });
  const admin = await prisma.admin.findUnique({ where: { id: me.id } });
  if (!admin || !(await bcrypt.compare(String(current || ''), admin.password))) {
    return NextResponse.json({ error: 'বর্তমান পাসওয়ার্ড ভুল' }, { status: 400 });
  }
  await prisma.admin.update({ where: { id: admin.id }, data: { password: await bcrypt.hash(String(next), 10) } });
  return NextResponse.json({ ok: true });
}
