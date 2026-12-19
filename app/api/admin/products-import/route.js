import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BN = { '০': 0, '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
const num = (v) => {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  const t = String(v).replace(/[০-৯]/g, (d) => BN[d]).replace(/[^\d.]/g, '');
  const n = Math.round(parseFloat(t));
  return Number.isFinite(n) ? n : NaN;
};
const bool = (v, dflt) => {
  if (v === undefined || String(v).trim() === '') return dflt;
  return /^(1|y|yes|true|on|active|publish|published|হ্যাঁ|হ্যা|হাঁ)$/i.test(String(v).trim());
};
const str = (v, max) => (v === undefined || v === null ? undefined : String(v).trim().slice(0, max) || undefined);

async function uniqueSlug(model, text) {
  const base = slugify(text) || 'item';
  let slug = base;
  while (await prisma[model].findUnique({ where: { slug } })) slug = base + '-' + Math.random().toString(36).slice(2, 6);
  return slug;
}

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const { rows, mode = 'skip', createCategories = true } = body || {};
  if (!Array.isArray(rows) || !rows.length) return NextResponse.json({ error: 'কোনো সারি নেই' }, { status: 400 });
  if (rows.length > 100) return NextResponse.json({ error: 'একবারে ১০০টির বেশি সারি নয়' }, { status: 400 });

  const cats = await prisma.category.findMany();
  const same = (c, t) => c.name.trim().toLowerCase() === t.toLowerCase() || c.slug.toLowerCase() === t.toLowerCase();

  // "Parent > Child" path (or a single name) → category id; creates missing ones when allowed
  async function categoryId(pathText) {
    const parts = String(pathText || '').split(/\s*[>›»]\s*/).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return null;
    let parent = null;
    for (let k = 0; k < parts.length; k++) {
      const t = parts[k];
      let found = cats.find((c) => (c.parentId ?? null) === (parent ? parent.id : null) && same(c, t));
      if (!found && parts.length === 1) found = cats.find((c) => same(c, t)); // plain name: match anywhere
      if (!found) {
        if (!createCategories) return undefined;
        const max = cats.reduce((m, c) => Math.max(m, c.sortOrder || 0), 0);
        found = await prisma.category.create({ data: { name: t.slice(0, 190), slug: await uniqueSlug('category', t), parentId: parent ? parent.id : null, sortOrder: max + 1 } });
        cats.push(found);
      }
      parent = found;
    }
    return parent.id;
  }

  const out = [];
  for (const r of rows) {
    const line = r._line;
    const name = str(r.name, 190);
    try {
      if (!name) throw new Error('name নেই');
      const price = num(r.price);
      if (price === null || Number.isNaN(price) || price < 0) throw new Error('price ঠিক নয়');
      const oldPrice = num(r.oldPrice);
      const stock = num(r.stock);
      if (Number.isNaN(oldPrice) || Number.isNaN(stock)) throw new Error('old_price / stock ঠিক নয়');

      const imgs = r.images === undefined ? undefined : String(r.images).split(/[|\n,]/).map((x) => x.trim()).filter(Boolean).join(',') || undefined;
      const data = {
        name, price,
        ...(oldPrice !== null ? { oldPrice } : {}),
        ...(stock !== null ? { stock } : {}),
        ...(str(r.brand, 190) ? { brand: str(r.brand, 190) } : {}),
        ...(r.options ? { options: String(r.options).split(/[|,]/).map((x) => x.trim()).filter(Boolean).join(', ') } : {}),
        ...(imgs ? { images: imgs } : {}),
        ...(str(r.imageAlt, 190) ? { imageAlt: str(r.imageAlt, 190) } : {}),
        ...(r.description ? { description: String(r.description).trim() } : {}),
        ...(str(r.focusKeyword, 190) ? { focusKeyword: str(r.focusKeyword, 190) } : {}),
        ...(r.secondaryKeywords ? { secondaryKeywords: String(r.secondaryKeywords).trim() } : {}),
        ...(str(r.metaTitle, 190) ? { metaTitle: str(r.metaTitle, 190) } : {}),
        ...(r.metaDescription ? { metaDescription: String(r.metaDescription).trim() } : {}),
      };
      const flags = { isTrending: bool(r.isTrending, undefined), isFeatured: bool(r.isFeatured, undefined), active: bool(r.active, undefined) };
      Object.entries(flags).forEach(([k, v]) => { if (v !== undefined) data[k] = v; });
      if (r.category) {
        const id = await categoryId(r.category);
        if (id === undefined) throw new Error(`ক্যাটাগরি "${r.category}" পাওয়া যায়নি`);
        data.categoryId = id;
      }

      const wantSlug = r.slug ? slugify(r.slug) : '';
      const existing = wantSlug
        ? await prisma.product.findUnique({ where: { slug: wantSlug } })
        : await prisma.product.findFirst({ where: { name } });
      if (existing) {
        if (mode !== 'update') { out.push({ line, name, status: 'skipped', message: 'আগে থেকেই আছে' }); continue; }
        await prisma.product.update({ where: { id: existing.id }, data });
        out.push({ line, name, status: 'updated' });
      } else {
        const slug = wantSlug && !(await prisma.product.findUnique({ where: { slug: wantSlug } })) ? wantSlug : await uniqueSlug('product', wantSlug || name);
        await prisma.product.create({ data: { stock: 100, ...data, slug } });
        out.push({ line, name, status: 'created' });
      }
    } catch (e) {
      out.push({ line, name: name || '—', status: 'error', message: String(e.message || e).split('\n').pop() });
    }
  }
  return NextResponse.json({ results: out });
}
