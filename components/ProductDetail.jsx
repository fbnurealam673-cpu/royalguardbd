'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Fingerprint, Grip, KeyRound, BatteryMedium, ShieldCheck, Smartphone, Clock, Truck, Check, Wrench, X } from 'lucide-react';
import { useCart } from './CartProvider';
import { tk } from '@/lib/utils';
import TrackEvent from './TrackEvent';
import SafeImg from './SafeImg';

const DAY = [KeyRound, Smartphone, ShieldCheck, Clock];
const icon = (t) => (/finger/i.test(t) ? Fingerprint : /pin|code|password/i.test(t) ? Grip : /card|key/i.test(t) ? KeyRound : /batter/i.test(t) ? BatteryMedium : /app|phone|wifi|blue/i.test(t) ? Smartphone : ShieldCheck);
const wrap = 'mx-auto max-w-[1228px] px-4';

export default function ProductDetail({ p, images, category, whatsapp }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [option, setOption] = useState(p.options[0] || '');
  const [date, setDate] = useState('');
  const { add, ensure } = useCart();
  const router = useRouter();
  const out = p.stock <= 0;
  const alt = p.imageAlts?.[images[active]] || p.imageAlt || p.name;

  const order = () => {
    try { sessionStorage.setItem('installDate', date); } catch {}
    ensure({ ...p, option }, 1);
    router.push('/checkout');
  };
  const feature = ([title, text], left) => {
    const Icon = icon(title);
    return (
      <div key={title} className={left ? 'lg:text-right' : ''}>
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white ${left ? 'lg:ml-auto' : ''}`}><Icon size={20} /></span>
        <h3 className="mt-2 font-bold">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{text}</p>
      </div>
    );
  };

  return (
    <>
      <TrackEvent event="view_item" data={{ id: p.id, name: p.name, price: p.price }} />
      <section className={`${wrap} py-8 text-center`}>
        {p.tagline && <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">{p.tagline}</p>}
        <h1 className="mb-6 mt-2 text-2xl font-extrabold md:text-4xl">{p.name.split(/\b([A-Z]\d+)\b/).map((t, i) => (i % 2 ? <span key={i} className="text-primary">{t}</span> : t))}</h1>
        <div className="grid grid-cols-2 items-center gap-6 lg:grid-cols-[1fr_460px_1fr] lg:text-left">
          <div className="order-2 space-y-6 lg:order-1">{p.highlights.slice(0, 3).map((h) => feature(h, true))}</div>
          <div className="order-1 col-span-2 min-w-0 lg:order-2 lg:col-span-1">
            <button type="button" aria-label="Enlarge image" onClick={() => setZoom(true)} className="mx-auto block aspect-square w-full max-w-[460px] overflow-hidden rounded-2xl bg-slate-100">
              <SafeImg key={images[active]} src={images[active]} alt={alt} className="h-full w-full object-contain" />
            </button>
            {images.length > 1 && (
              <div className="no-scrollbar mt-3 flex justify-center gap-2 overflow-x-auto">
                {images.map((src, i) => (
                  <button key={src + i} type="button" aria-label={`Image ${i + 1}`} onClick={() => setActive(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white ${i === active ? 'border-primary' : 'border-transparent'}`}>
                    <SafeImg src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="order-3 space-y-6">{p.highlights.slice(3).map((h) => feature(h, false))}</div>
        </div>
      </section>

      <section className="bg-slate-100 py-10">
        <div className={`${wrap} grid items-start gap-8 lg:grid-cols-[1fr_524px]`}>
          <div className="min-w-0 lg:pt-10">
            <h2 className="text-2xl font-extrabold md:text-3xl">{p.headline || p.name}</h2>
            {p.description && <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">{p.description}</p>}
            {p.dayToDay.length > 0 && <h3 className="mt-5 font-bold">What this means day to day</h3>}
            {p.dayToDay.map(([title, text], i) => {
              const Icon = DAY[i % DAY.length];
              return <div key={title} className="mt-3 flex gap-3 text-sm leading-6"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={16} /></span><p><b>{title}</b> <span className="text-slate-600">{text}</span></p></div>;
            })}
            {p.options.length > 0 && (
              <>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-primary">Available in</p>
                <div className="mt-2 flex flex-wrap gap-2">{p.options.map((o) => <button key={o} onClick={() => setOption(o)} aria-pressed={option === o} className={`rounded-full border bg-white px-4 py-2 text-sm font-semibold ${option === o ? 'border-primary' : ''}`}>{o}</button>)}</div>
              </>
            )}
            {p.installNote.map((l, i) => <p key={l} className={`mt-3 flex gap-2 text-sm ${i ? 'text-slate-600' : 'font-semibold text-green-700'}`}>{i ? <Truck size={16} className="shrink-0" /> : <Check size={16} className="shrink-0" />}{l}</p>)}
            <p className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t pt-4 text-sm">
              {p.brand && <span><span className="text-slate-400">Brand</span> {p.brand}</span>}
              {category && <span><span className="text-slate-400">Category</span> <Link href={`/category/${category.slug}`} className="text-primary">{category.name}</Link></span>}
            </p>
          </div>

          <div className="min-w-0 rounded-2xl bg-white p-5 text-center shadow-lg md:p-8">
            {p.quote ? <p className="text-2xl font-bold text-primary">Price on Request</p> : (
              <>
                {p.oldPrice > p.price && <s className="text-lg font-semibold text-slate-400">{tk(p.oldPrice)}</s>}
                <div className={`mt-2 grid gap-3 ${p.emi ? 'grid-cols-2' : ''}`}>
                  <div className="rounded-xl border-2 border-primary bg-primary/5 p-3 text-primary"><b className="text-2xl">{tk(p.price)}</b><p className="text-xs text-slate-600">Cash price</p></div>
                  {p.emi && <div className="rounded-xl border p-3 text-primary"><b className="text-2xl">0% EMI</b><p className="text-xs text-slate-600">from {tk(p.emi)}/month</p></div>}
                </div>
                {p.oldPrice > p.price && <p className="mt-3 rounded-lg bg-green-50 p-2.5 text-left text-sm text-green-800"><b>Best price.</b> You save {tk(p.oldPrice - p.price)}.</p>}
              </>
            )}
            {p.badge && <span className="mt-4 inline-block rounded-full bg-slate-600 px-4 py-2 text-xs font-bold text-white">{p.badge}</span>}
            {p.quote ? <a href="#inquiry" className="btn-solid mt-4 w-full rounded-lg py-3">Ask for price</a>
              : <button disabled={out} onClick={order} className="btn-solid mt-4 w-full gap-2 rounded-lg py-3.5 font-bold disabled:opacity-50"><ShoppingBag size={17} />{out ? 'Out of stock' : 'Order Now'}</button>}
            {whatsapp && <a href={`${whatsapp}?text=${encodeURIComponent(`I want to order ${p.name}${option ? ` (${option})` : ''}${date ? `, installation date ${date}` : ''}`)}`} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-lg border py-3 text-sm font-bold text-green-700">Order via WhatsApp</a>}
            {!p.quote && !out && <button onClick={() => add({ ...p, option }, 1)} className="mt-3 text-sm font-semibold text-primary underline">Add to cart</button>}
            <dl className="mt-4 rounded-xl bg-slate-50 px-4 text-sm">{[['Replacement Warranty', p.warrantyReplace], ['Service Warranty', p.warrantyService]].map(([k, v]) => v && <div key={k} className="flex justify-between gap-3 border-b py-3 last:border-0"><dt className="text-slate-500">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
            {p.installNote.length > 0 && (
              <div className="mt-3 rounded-xl border p-4 text-left">
                <p className="flex items-center gap-2 text-sm font-bold"><Wrench size={16} className="text-primary" />Expert installation</p>
                <label className="mt-2 block text-xs font-semibold">Choose installation date
                  <input type="date" value={date} min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} className="input mt-1" />
                </label>
              </div>
            )}
            {p.emi && <p className="mt-3 text-xs text-slate-400">0% interest. Pay with a partner bank credit card.</p>}
          </div>
        </div>
      </section>

      {zoom && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-3" onClick={() => setZoom(false)}>
          <button type="button" aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"><X size={22} /></button>
          <SafeImg src={images[active]} alt={alt} className="max-h-full max-w-full rounded-lg object-contain" />
        </div>
      )}
    </>
  );
}
