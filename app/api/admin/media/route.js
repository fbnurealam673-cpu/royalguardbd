import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PAGE = 60;

// list library items WITHOUT loading the image bytes
export async function GET(req) {
  const page = Math.max(1, parseInt(new URL(req.url).searchParams.get('page') || '1', 10) || 1);
  const type = new URL(req.url).searchParams.get('type'); // 'image' to hide videos
  try {
    const where = type === 'image' ? "WHERE mime LIKE 'image/%'" : '';
    const rows = await prisma.$queryRawUnsafe(`SELECT id, mime, createdAt, LENGTH(data) AS size FROM \`Media\` ${where} ORDER BY createdAt DESC, id DESC LIMIT ${PAGE + 1} OFFSET ${(page - 1) * PAGE}`);
    const more = rows.length > PAGE;
    const items = rows.slice(0, PAGE).map((r) => ({ id: r.id, url: '/uploads/' + r.id, mime: r.mime, size: Number(r.size), createdAt: r.createdAt }));
    return NextResponse.json({ items, more, page });
  } catch (e) {
    return NextResponse.json({ error: 'লাইব্রেরি লোড হয়নি — `npx prisma db push` চালিয়ে Media টেবিল বানান। (' + String(e.message).split('\n').pop() + ')' }, { status: 500 });
  }
}
