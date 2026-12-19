import { NextResponse } from 'next/server';
import path from 'path';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function usage(url) {
  const [products, categories, banners, pages] = await Promise.all([
    prisma.product.count({ where: { images: { contains: url } } }),
    prisma.category.count({ where: { image: url } }),
    prisma.banner.count({ where: { image: url } }),
    prisma.page.count({ where: { sections: { contains: url } } }),
  ]);
  return { products, categories, banners, pages, total: products + categories + banners + pages };
}

export async function GET(_, { params }) {
  return NextResponse.json(await usage('/uploads/' + path.basename(params.id)));
}

export async function DELETE(req, { params }) {
  const id = path.basename(params.id);
  const force = new URL(req.url).searchParams.get('force') === '1';
  const u = await usage('/uploads/' + id);
  if (u.total && !force) return NextResponse.json({ error: 'in_use', usage: u }, { status: 409 });
  await prisma.media.delete({ where: { id } }).catch(() => {});
  return NextResponse.json({ ok: true });
}
