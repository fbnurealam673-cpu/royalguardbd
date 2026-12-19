import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { toCard, treeIds } from '@/lib/utils';
import ProductCard from '@/components/ProductCard';
import JsonLd from '@/components/JsonLd';
import { getSettings } from '@/lib/settings';
import { pageMeta, clip, siteBase, breadcrumbLd, kwList } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const cat = await prisma.category.findUnique({ where: { slug: decodeURIComponent(params.slug) } }).catch(() => null);
  if (!cat || !cat.active) return {};
  const s = await getSettings();
  return pageMeta(s, {
    title: cat.name,
    absolute: cat.metaTitle || undefined,
    description: clip(cat.metaDescription || `${cat.name} — buy at the best price`),
    path: `/category/${cat.slug}`,
    image: cat.image,
    imageAlt: cat.imageAlt || cat.name,
    keywords: kwList(cat.focusKeyword, cat.secondaryKeywords),
  });
}

export default async function CategoryPage({ params }) {
  const cat = await prisma.category.findUnique({ where: { slug: decodeURIComponent(params.slug) } });
  if (!cat || !cat.active) notFound();
  const all = await prisma.category.findMany({ where: { active: true }, select: { id: true, parentId: true, name: true, slug: true }, orderBy: { sortOrder: 'asc' } });
  const products = await prisma.product.findMany({ where: { active: true, categoryId: { in: treeIds(all, cat.id) } }, orderBy: { id: 'desc' } });
  const subs = all.filter((c) => c.parentId === cat.id);
  const crumbs = [];
  for (let c = all.find((x) => x.id === cat.parentId); c && crumbs.length < 5; c = all.find((x) => x.id === c.parentId)) crumbs.unshift(c);
  const base = siteBase(await getSettings());
  const trail = [['Home', '/'], ...[...crumbs, cat].map((c) => [c.name, `/category/${c.slug}`])];
  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4">
      <JsonLd data={breadcrumbLd(base, trail)} />
      <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-slate-500">
        <Link href="/" className="hover:text-primary">Home</Link>
        {crumbs.map((c) => <span key={c.id} className="flex items-center gap-1"><ChevronRight size={12} /><Link href={`/category/${c.slug}`} className="hover:text-primary">{c.name}</Link></span>)}
        <ChevronRight size={12} /><span className="text-slate-700">{cat.name}</span>
      </nav>
      <h1 className="mb-4 text-xl font-semibold">{cat.name}</h1>
      {subs.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {subs.map((c) => <Link key={c.id} href={`/category/${c.slug}`} className="rounded-full border border-primary/30 bg-white px-4 py-1.5 text-sm text-primary transition hover:bg-primary hover:text-white">{c.name}</Link>)}
        </div>
      )}
      {products.length === 0 ? <p className="py-20 text-center text-slate-500">No products in this category yet.</p> : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {products.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
        </div>
      )}
    </div>
  );
}
