'use client';
import SafeImg from '@/components/SafeImg';
import Link from 'next/link';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useCart } from '@/components/CartProvider';
import { tk } from '@/lib/utils';

export default function CartPage() {
  const { items, setQty, remove, subtotal, ready } = useCart();
  if (!ready) return <div className="py-24 text-center text-slate-400">Loading...</div>;
  if (!items.length) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500">Your cart is empty.</p>
        <Link href="/" className="btn-solid mt-4 px-5 py-2 text-sm">Start shopping</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-4xl px-3 py-6 sm:px-4">
      <h1 className="mb-4 text-xl font-semibold">My cart</h1>
      <div className="divide-y rounded-xl border border-slate-200">
        {items.map((i) => (
          <div key={i.key} className="flex items-center gap-3 p-3">
            <SafeImg src={i.image} alt={i.name} className="h-16 w-16 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm">{i.name}{i.option && ` (${i.option})`}</Link>
              <div className="mt-1 text-sm font-semibold text-primary">{tk(i.price)}</div>
              <div className="mt-2 flex items-center gap-2">
                <button aria-label="Less" onClick={() => setQty(i.key, i.qty - 1)} className="rounded border p-1"><Minus size={12} /></button>
                <span className="w-6 text-center text-sm">{i.qty}</span>
                <button aria-label="More" onClick={() => setQty(i.key, i.qty + 1)} className="rounded border p-1"><Plus size={12} /></button>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">{tk(i.price * i.qty)}</div>
              <button aria-label="Remove" onClick={() => remove(i.key)} className="mt-2 text-red-500"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-4">
        <span className="font-medium">Subtotal</span><span className="text-lg font-bold">{tk(subtotal)}</span>
      </div>
      <Link href="/checkout" className="btn-solid mt-4 w-full py-3 text-sm">Checkout</Link>
    </div>
  );
}
