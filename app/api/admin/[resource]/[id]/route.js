import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RESOURCES, cleanBody } from '@/lib/resources';
import { treeIds } from '@/lib/utils';
import { SYSTEM_PAGES } from '@/lib/pages';

export async function PUT(req, { params }) {
  const r = RESOURCES[params.resource];
  if (!r) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const data = cleanBody(r, await req.json());
  if (r.model === 'category' && data.parentId) {
    const all = await prisma.category.findMany({ select: { id: true, parentId: true } });
    if (treeIds(all, Number(params.id)).includes(data.parentId)) {
      return NextResponse.json({ error: 'একটি ক্যাটাগরি নিজের বা নিজের sub-category-র ভেতরে যেতে পারে না' }, { status: 400 });
    }
  }
  try {
    const row = await prisma[r.model].update({ where: { id: Number(params.id) }, data, ...(r.select ? { select: r.select } : {}) });
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: 'সেভ করা যায়নি: ' + e.message.split('\n').pop() }, { status: 400 });
  }
}

export async function DELETE(_, { params }) {
  const r = RESOURCES[params.resource];
  if (!r) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (r.model === 'page') {
    const p = await prisma.page.findUnique({ where: { id: Number(params.id) } });
    if (Object.hasOwn(SYSTEM_PAGES, p?.slug)) return NextResponse.json({ error: 'এই পেজ delete করা যাবে না' }, { status: 400 });
  }
  await prisma[r.model].delete({ where: { id: Number(params.id) } });
  return NextResponse.json({ ok: true });
}
