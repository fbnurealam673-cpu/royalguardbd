'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Mail, Plus } from 'lucide-react';
import { useCart } from './CartProvider';
import { tk } from '@/lib/utils';
import SafeImg from './SafeImg';

export default function ProductCard({ p, compact }) {
  const { add } = useCart();
  const router = useRouter();
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
      <Link href={`/product/${p.slug}`} className="relative block aspect-square bg-slate-50">
        {p.stock <= 0 && <span className="absolute right-2 top-2 rounded bg-slate-800 px-2 py-0.5 text-[10px] text-white">Out of stock</span>}
        {p.discount > 0 && (
          <span className="absolute left-2 top-2 z-10 rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">-{p.discount}%</span>
        )}
        <SafeImg src={p.image} alt={p.imageAlt || p.name} loading="lazy" className="h-full w-full object-cover" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-semibold hover:text-primary">{p.name}</Link>
        {p.points?.length > 0 && <ul className="list-disc pl-4 text-xs text-slate-500">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>}
        {p.warranty && <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-semibold">{p.warranty}</span>}
        <div className="mt-auto flex items-end justify-between gap-2">
          <div>
            {p.quote ? <b className="text-sm text-primary">Price on Request</b> : <><b className="text-primary">{tk(p.price)}</b> {p.oldPrice > p.price && <s className="text-xs text-slate-400">{tk(p.oldPrice)}</s>}</>}
            {!p.quote && p.emi && <p className="text-[10px] text-slate-500">0% EMI from {tk(p.emi)}/month</p>}
          </div>
          {p.quote ? <Link href={`/product/${p.slug}#inquiry`} aria-label="Ask price" className="btn-solid h-9 w-9 shrink-0 rounded-full"><Mail size={15} /></Link>
            : <button aria-label="Add to cart" disabled={p.stock <= 0} onClick={() => (p.options.length ? router.push(`/product/${p.slug}`) : add(p))} className="btn-solid h-9 w-9 shrink-0 rounded-full disabled:opacity-40">{compact ? <Plus size={17} /> : <ShoppingCart size={15} />}</button>}
        </div>
      </div>
    </div>
  );
}
