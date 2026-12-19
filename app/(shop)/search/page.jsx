import { prisma } from '@/lib/prisma';
import { toCard } from '@/lib/utils';
import ProductCard from '@/components/ProductCard';

export const metadata = { robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }) {
  const q = (searchParams.q || '').trim();
  const filter = searchParams.filter;
  const where = { active: true };
  let title = 'All products';
  if (filter === 'trending') { where.isTrending = true; title = 'Trending'; }
  else if (filter === 'featured') { where.isFeatured = true; title = 'Featured products'; }
  if (q) { where.OR = [{ name: { contains: q } }, { brand: { contains: q } }]; title = `"${q}" results`; }
  const products = await prisma.product.findMany({ where, orderBy: { id: 'desc' }, take: 80 });
  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4">
      <h1 className="mb-4 text-xl font-semibold">{title}</h1>
      {products.length === 0 ? <p className="py-20 text-center text-slate-500">No products found.</p> : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {products.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
        </div>
      )}
    </div>
  );
}
