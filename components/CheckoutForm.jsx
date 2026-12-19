'use client';
import SafeImg from '@/components/SafeImg';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartProvider';
import { tk } from '@/lib/utils';
import { track } from '@/lib/track';

export default function CheckoutForm({ s }) {
  const { items, subtotal, clear, ready } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ name: '', phone: '', address: '', note: '', area: 'dhaka', paymentMethod: 'cod', trxId: '', refCode: '' });
  const [disc, setDisc] = useState(0);
  useEffect(() => {
    try { const d = sessionStorage.getItem('installDate'); if (d) setF((x) => ({ ...x, note: `Installation date: ${d}` })); } catch {}
    try { const m = document.cookie.match(/(?:^|; )aff_ref=([A-Z0-9]+)/); if (m) setF((x) => ({ ...x, refCode: m[1] })); } catch {}
  }, []);
  // preview of the friend's first-order discount (the server decides again when the order is placed)
  useEffect(() => {
    const code = f.refCode.trim();
    if (!code || !f.phone) { setDisc(0); return; }
    const t = setTimeout(() => {
      fetch(`/api/referral/check?code=${encodeURIComponent(code)}&phone=${encodeURIComponent(f.phone)}&subtotal=${subtotal}`).then((r) => r.json()).then((d) => setDisc(d.discount || 0)).catch(() => setDisc(0));
    }, 400);
    return () => clearTimeout(t);
  }, [f.refCode, f.phone, subtotal]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const delivery = Number(f.area === 'dhaka' ? s.deliveryDhaka : s.deliveryOutside) || 0;

  const started = useRef(false);
  useEffect(() => {
    if (ready && items.length && !started.current) { started.current = true; track('begin_checkout', { items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })) }); }
  }, [ready, items]);

  if (!ready) return <div className="py-24 text-center text-slate-400">Loading...</div>;
  if (!items.length) return (
    <div className="py-24 text-center"><p className="text-slate-500">Cart is empty.</p><Link href="/" className="btn-solid mt-4 px-5 py-2 text-sm">Shop now</Link></div>
  );

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...f, items: items.map((i) => ({ id: i.id, qty: i.qty, option: i.option })) }),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(d.error || 'Something went wrong');
    clear(); router.push('/order-success/' + d.orderNo);
  }

  const payNumber = f.paymentMethod === 'bkash' ? s.bkashNumber : s.nagadNumber;
  return (
    <form onSubmit={submit} className="mx-auto grid max-w-5xl gap-6 px-3 py-6 sm:px-4 md:grid-cols-5">
      <div className="space-y-4 md:col-span-3">
        <h1 className="text-xl font-semibold">Delivery details</h1>
        <input required placeholder="Your name" value={f.name} onChange={set('name')} className="input" />
        <input required inputMode="numeric" placeholder="Mobile number (01XXXXXXXXX)" value={f.phone} onChange={set('phone')} className="input" />
        <textarea required rows={3} placeholder="Full address" value={f.address} onChange={set('address')} className="input" />
        <div className="grid grid-cols-2 gap-2">
          {[['dhaka', 'Inside Dhaka', s.deliveryDhaka], ['outside', 'Outside Dhaka', s.deliveryOutside]].map(([v, l, c]) => (
            <label key={v} className={`cursor-pointer rounded-lg border p-3 text-sm ${f.area === v ? 'border-primary bg-primary/5' : 'border-slate-200'}`}>
              <input type="radio" className="mr-2" checked={f.area === v} onChange={() => setF({ ...f, area: v })} />{l} <b>({tk(c)})</b>
            </label>
          ))}
        </div>
        <h2 className="pt-2 font-semibold">Payment method</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {[['cod', 'Cash on delivery'], ['bkash', 'bKash'], ['nagad', 'Nagad']].map(([v, l]) => (
            <label key={v} className={`cursor-pointer rounded-lg border p-3 text-sm ${f.paymentMethod === v ? 'border-primary bg-primary/5' : 'border-slate-200'}`}>
              <input type="radio" className="mr-2" checked={f.paymentMethod === v} onChange={() => setF({ ...f, paymentMethod: v })} />{l}
            </label>
          ))}
        </div>
        {f.paymentMethod !== 'cod' && (
          <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
            <p>Using <b>{f.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'}</b>, <b>Send Money</b> to: <b className="select-all text-primary">{payNumber}</b></p>
            <p>Amount: <b>{tk(subtotal + delivery - disc)}</b> — then enter the Transaction ID below.</p>
            <input required placeholder="Transaction ID (TrxID)" value={f.trxId} onChange={set('trxId')} className="input uppercase" />
          </div>
        )}
        <input placeholder="Referral code (optional)" value={f.refCode} onChange={(e) => setF({ ...f, refCode: e.target.value.toUpperCase() })} className="input uppercase" maxLength={12} />
        <textarea rows={2} placeholder="Order note (optional)" value={f.note} onChange={set('note')} className="input" />
      </div>
      <div className="md:col-span-2">
        <div className="sticky top-32 rounded-xl border border-slate-200 p-4">
          <h2 className="mb-3 font-semibold">Order summary</h2>
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {items.map((i) => (
              <div key={i.key} className="flex items-center gap-2 text-sm">
                <SafeImg src={i.image} alt={i.name} className="h-10 w-10 rounded object-cover" />
                <span className="line-clamp-1 flex-1">{i.name} × {i.qty}</span><span>{tk(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{tk(subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery charge</span><span>{tk(delivery)}</span></div>
            {disc > 0 && <div className="flex justify-between text-primary"><span>Referral discount</span><span>− {tk(disc)}</span></div>}
            <div className="flex justify-between text-base font-bold"><span>Total</span><span>{tk(subtotal + delivery - disc)}</span></div>
          </div>
          {err && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-600">{err}</p>}
          <button disabled={busy} className="btn-solid mt-4 w-full py-3 text-sm disabled:opacity-60">{busy ? 'Please wait...' : 'Place order'}</button>
        </div>
      </div>
    </form>
  );
}
