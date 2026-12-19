import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { RESOURCES, cleanBody } from '@/lib/resources';
import { slugify } from '@/lib/utils';
export const dynamic = 'force-dynamic';

async function uniqueSlug(model, text) {
  const base = slugify(text) || 'item';
  let slug = base;
  const reserved = ['admin', 'api', 'cart', 'checkout', 'search', 'track', 'product', 'category', 'uploads', 'order-success', 'compare'];
  while ((model === 'page' && reserved.includes(slug)) || await prisma[model].findUnique({ where: { slug } })) {
    slug = base + '-' + Math.random().toString(36).slice(2, 6);
  }
  return slug;
}

export async function GET(_, { params }) {
  const r = RESOURCES[params.resource];
  if (!r) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const data = await prisma[r.model].findMany({ ...(r.select ? { select: r.select } : { include: r.include }), orderBy: r.orderBy });
  return NextResponse.json(data);
}

export async function POST(req, { params }) {
  const r = RESOURCES[params.resource];
  if (!r) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const data = cleanBody(r, await req.json());
  if (r.slugFrom) data.slug = await uniqueSlug(r.model, data[r.slugFrom]);
  try {
    const row = await prisma[r.model].create({ data, ...(r.select ? { select: r.select } : {}) });
    return NextResponse.json(row);
  } catch (e) {
    return NextResponse.json({ error: 'সেভ করা যায়নি: ' + e.message.split('\n').pop() }, { status: 400 });
  }
}
