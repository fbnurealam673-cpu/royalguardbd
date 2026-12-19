import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { toCard, treeIds } from '@/lib/utils';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  return pageMeta(await getSettings(), { title: 'Our Products', description: 'All smart home products.', path: '/shop' });
}
export default async function Shop({ searchParams }) {
  const [all, cats] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: { id: 'desc' } }),
    prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
  ]);
  const brand = searchParams.brand;
  const list = brand ? all.filter((p) => p.brand === brand) : all;
  const brands = [...new Set(all.map((p) => p.brand).filter(Boolean))].map((b) => [b, all.filter((p) => p.brand === b).length]).sort((a, b) => b[1] - a[1]);
  const groups = cats.filter((c) => !c.parentId).map((c) => { const ids = treeIds(cats, c.id); return { ...c, ids, list: list.filter((p) => ids.includes(p.categoryId)) }; });
  const used = groups.flatMap((g) => g.ids);
  const shown = [...groups, { id: 0, name: 'Other products', slug: 'other', list: list.filter((p) => !used.includes(p.categoryId)) }].filter((g) => g.list.length);
  const chip = 'shrink-0 rounded-full border bg-white px-4 py-1.5 text-sm hover:border-primary';
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-3xl font-extrabold">Our Products</h1>
      <Link href="/compare" className="mt-3 inline-block rounded-full border bg-white px-4 py-2 text-sm"><b>Compare Products</b>: choose two or three and find the right one</Link>
      <nav className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
        <Link href="/shop" className={chip}>All</Link>
        {shown.map((g) => <a key={g.id} href={`#${g.slug}`} className={chip}>{g.name}</a>)}
      </nav>
      <div className="mt-6 grid gap-6 lg:grid-cols-[200px_1fr]">
        <aside className="no-scrollbar flex gap-2 overflow-x-auto lg:sticky lg:top-40 lg:flex-col lg:self-start">
          {brands.map(([b, n]) => <Link key={b} href={`/shop?brand=${encodeURIComponent(b)}`} className={`flex shrink-0 justify-between gap-3 rounded-lg border bg-white px-3 py-2 text-sm ${brand === b ? 'border-primary text-primary' : ''}`}><span>{b}</span><span className="text-slate-400">{n}</span></Link>)}
        </aside>
        <div className="min-w-0 space-y-8">
          {!shown.length && <p className="text-slate-500">No products found.</p>}
          {shown.map((g) => (
            <section key={g.id} id={g.slug} className="scroll-mt-40">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">{g.name}</h2>{g.id > 0 && <Link href={`/category/${g.slug}`} className="text-sm font-semibold text-primary">View all {g.list.length}</Link>}</div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">{g.list.slice(0, 12).map((p) => <ProductCard key={p.id} p={toCard(p)} />)}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
