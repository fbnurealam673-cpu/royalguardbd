import Link from 'next/link';
import Rail from './Rail';
import SafeImg from './SafeImg';

// round category tiles under the hero; slides left/right with arrows (or swipe on touch)
export default function CategoryStrip({ categories }) {
  if (!categories?.length) return null;
  return (
    <section aria-label="Categories" className="mx-auto max-w-7xl px-3 pt-4 sm:px-4">
      <h2 className="mb-4 text-center text-2xl">Product Categories</h2>
      <Rail gap="gap-3 sm:gap-5" small>
        {categories.map((c) => (
          <Link key={c.id} href={`/category/${c.slug}`} className="group flex w-24 shrink-0 snap-start flex-col items-center gap-1.5 sm:w-40">
            <span className="relative block h-24 w-24 overflow-hidden rounded-full bg-orange-100 ring-2 ring-transparent transition group-hover:ring-primary/40 sm:h-40 sm:w-40">
              {c.image
                ? <SafeImg src={c.image} alt={c.imageAlt || c.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                : <span className="flex h-full w-full items-center justify-center bg-primary/10 text-xl font-bold text-primary">{c.name?.trim()?.charAt(0)}</span>}
            </span>
            <span className="line-clamp-2 text-center text-xs leading-4 text-slate-700 group-hover:text-primary sm:text-sm">{c.name}</span>
          </Link>
        ))}
      </Rail>
    </section>
  );
}
