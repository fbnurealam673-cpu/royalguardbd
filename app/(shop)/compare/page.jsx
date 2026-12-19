import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { imgs, tk } from '@/lib/utils';
import Blocks, { getBlocks } from '@/components/Blocks';
import SafeImg from '@/components/SafeImg';
import Picker from './Picker';
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, { title: 'Compare products', description: `Compare ${s.siteName} products side by side: price, brand, options and availability.`, path: '/compare' });
}

export default async function Compare({ searchParams }) {
  const ids = [].concat(searchParams.ids || []).join(',').split(',').map(Number).filter(Boolean).slice(0, 3);
  const [all, picked] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, select: { id: true, name: true, categoryId: true }, orderBy: { name: 'asc' }, take: 500 }),
    ids.length ? prisma.product.findMany({ where: { id: { in: ids }, active: true }, include: { category: true } }) : [],
  ]);
  const list = ids.map((id) => picked.find((p) => p.id === id)).filter(Boolean);
  const popular = await prisma.comparison.findMany({ where: { active: true, productIds: { not: null } }, orderBy: { sortOrder: 'asc' } });
  const saved = await prisma.page.findUnique({ where: { slug: 'compare' } });
  const rows = [
    ['Price', (p) => <b>{p.priceOnRequest ? 'On request' : tk(p.price)}</b>], ['Regular price', (p) => (p.oldPrice > p.price ? tk(p.oldPrice) : '—')], ['Brand', (p) => p.brand || '—'],
    ['Category', (p) => p.category?.name || '—'], ['Options', (p) => String(p.options || '').split(',').filter(Boolean).join(', ') || '—'],
    ['Replacement warranty', (p) => p.warrantyReplace || '—'], ['Service warranty', (p) => p.warrantyService || '—'],
    ['After-sales', (p) => <span className="whitespace-pre-line">{String(p.afterSales || '—').replaceAll('|', ':')}</span>],
    ['Availability', (p) => (p.stock > 0 ? 'In stock' : 'Out of stock')],
  ];
  return (
    <>
    <Blocks blocks={getBlocks(saved || { slug: 'compare' })} />
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Picker key={ids.join()} all={all} initial={ids} />
      {list.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead><tr><th className="w-36 p-3" />{list.map((p) => (
              <th key={p.id} className="p-3 align-top"><Link href={`/product/${p.slug}`} className="block"><SafeImg src={imgs(p.images)[0]} alt={p.imageAlt || p.name} className="mb-2 aspect-square w-32 rounded-lg object-cover" /><span className="font-semibold hover:text-primary">{p.name}</span></Link></th>
            ))}</tr></thead>
            <tbody className="divide-y">{rows.map(([label, fn]) => <tr key={label}><th scope="row" className="p-3 font-medium text-slate-500">{label}</th>{list.map((p) => <td key={p.id} className="p-3">{fn(p)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {popular.length > 0 && <h2 className="mb-3 mt-10 text-xl font-bold">Popular Comparisons</h2>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{popular.map((c) => <Link key={c.id} href={`/compare?ids=${c.productIds}`} className="rounded-xl border bg-white p-4 hover:border-primary"><b className="text-sm">{c.title}</b><p className="mt-2 text-sm font-semibold text-primary">Compare Now</p></Link>)}</div>
    </div>
    </>
  );
}

