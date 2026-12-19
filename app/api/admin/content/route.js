import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdmin } from '@/lib/auth';
import D from '@/lib/content.json';
import { SYSTEM_PAGES } from '@/lib/pages';
import { mergeAffiliate, savedBlocks } from '@/lib/affiliateContent';

export async function GET(req) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const slug = req.nextUrl.searchParams.get('slug');
  if (!D[slug]) return NextResponse.json({ slugs: Object.keys(D) });
  const row = await prisma.page.findUnique({ where: { slug } });
  // affiliates: always the full list of boxes the /affiliate page uses (old saves in another shape are ignored)
  if (slug === 'affiliates') return NextResponse.json({ blocks: mergeAffiliate(savedBlocks(row?.sections)) });
  let blocks = D[slug];
  try { const v = JSON.parse(row.sections); if (v.blocks && (slug !== 'home' || v.blocks[0]?.id)) blocks = v.blocks; } catch {}
  return NextResponse.json({ blocks });
}
export async function POST(req) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { slug, blocks } = await req.json();
  if (!D[slug] || !Array.isArray(blocks)) return NextResponse.json({ error: 'Invalid' }, { status: 400 });
  const sections = JSON.stringify({ blocks: slug === 'affiliates' ? mergeAffiliate(blocks) : blocks });
  await prisma.page.upsert({ where: { slug }, update: { sections }, create: { slug, title: SYSTEM_PAGES[slug], sections } });
  return NextResponse.json({ ok: true });
}
