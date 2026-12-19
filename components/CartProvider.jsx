'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { track } from '@/lib/track';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem('dv_cart') || '[]').map((i) => ({ ...i, key: i.key || i.id + '|' }))); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem('dv_cart', JSON.stringify(items)); }, [items, ready]);

  const keyOf = (p) => p.id + '|' + (p.option || '');
  const pack = (p, qty) => ({ key: keyOf(p), option: p.option || '', id: p.id, name: p.name, price: p.price, image: p.image, slug: p.slug, qty });
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 1800); };

  const add = (p, qty = 1) => {
    setItems((prev) => prev.find((i) => i.key === keyOf(p))
      ? prev.map((i) => (i.key === keyOf(p) ? { ...i, qty: i.qty + qty } : i))
      : [...prev, pack(p, qty)]);
    track('add_to_cart', { id: p.id, name: p.name, price: p.price, qty });
    flash('Added to cart ✓');
  };
  // "Order now": make sure the product is in the cart, then go to checkout
  const ensure = (p, qty = 1) => setItems((prev) => (prev.find((i) => i.key === keyOf(p)) ? prev.map((i) => (i.key === keyOf(p) ? { ...i, qty } : i)) : [...prev, pack(p, qty)]));
  const setQty = (key, qty) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i)));
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const clear = () => setItems([]);
  const count = items.reduce((t, i) => t + i.qty, 0);
  const subtotal = items.reduce((t, i) => t + i.qty * i.price, 0);

  return (
    <Ctx.Provider value={{ items, add, ensure, setQty, remove, clear, count, subtotal, ready }}>
      {children}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2 text-sm text-white shadow-lg">{toast}</div>
      )}
    </Ctx.Provider>
  );
}
