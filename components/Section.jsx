import Link from 'next/link';
import Rail from './Rail';
import ProductCard from './ProductCard';

export default function Section({ title, href, products }) {
  if (!products?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 sm:px-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 sm:text-lg">{title}</h2>
        {href && <Link href={href} className="text-xs font-medium text-primary hover:underline">View all ›</Link>}
      </div>
      <Rail>
        {products.map((p) => <div key={p.id} className="flex w-[calc((100%-0.75rem)/2)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/3)] lg:w-[calc((100%-3rem)/5)]"><ProductCard p={p} /></div>)}
      </Rail>
    </section>
  );
}
