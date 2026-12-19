'use client';
import { useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import Rail from './Rail';
import HeroImages from './HeroImages';
import { heroImages } from '@/lib/heroImages';

const W = 'mx-auto max-w-6xl px-4';
const yt = (l) => String(l).split(/youtu\.be\/|v=/)[1]?.split(/[?&]/)[0];
const lines = (t) => String(t || '').split('\n').filter(Boolean);
const Btn = ({ href, children, line }) => <Link href={href || '#'} className={`rounded-md border px-5 py-3 text-sm font-bold ${line ? 'border-white/40 bg-black/20 text-white' : 'border-primary bg-primary text-white'}`}>{children}</Link>;

const ytOf = (l) => (String(l || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/) || [])[1] || yt(l);
const fileOf = (x) => x.video || (/^\/uploads\/|\.(mp4|webm)(\?|#|$)/i.test(x.link || '') ? x.link : '');
// small preview image for a list card; an uploaded video with no thumbnail shows its own first frame
function Thumb({ x, className }) {
  const f = fileOf(x);
  if (!x.image && f) return <video src={f + '#t=0.5'} preload="metadata" muted playsInline className={className} />;
  return <img src={x.image} alt="" loading="lazy" className={className} />;
}
const Quote = ({ t, className }) => (t ? <span className={className}>“{t}”</span> : null);

export function Stories({ b }) {
  const [n, setN] = useState(0);
  const [play, setPlay] = useState(false);
  const c = b?.items?.[n] || b?.items?.[0];
  if (!c) return null;
  const file = fileOf(c);
  const id = file ? '' : ytOf(c.link);
  const choose = (i) => { setN(i); setPlay(true); };
  return (
    <section className={`${W} py-14`}>
      <h2 className="text-center text-3xl font-extrabold">{b.title}</h2><p className="mb-8 mt-3 text-center text-slate-400">{b.text}</p>
      <div className="grid items-start gap-6 lg:grid-cols-[2.3fr_1fr]">
        <div className="min-w-0">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-xl">
            {file ? (
              play ? <video key={file} src={file} poster={c.image || undefined} controls autoPlay playsInline className="h-full w-full bg-black object-contain" />
                : <button className="h-full w-full" onClick={() => setPlay(true)} aria-label="Play video">
                    {c.image ? <img src={c.image} alt={c.title} className="h-full w-full object-cover" /> : <video src={file + '#t=0.5'} preload="metadata" muted playsInline className="h-full w-full object-cover" />}
                    <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-xl text-primary">▶</span></button>
            ) : play && id ? <iframe key={id} className="h-full w-full" src={`https://www.youtube.com/embed/${id}?autoplay=1`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen title={c.title} />
              : <button className="h-full w-full" onClick={() => (id ? setPlay(true) : window.open(c.link, '_blank', 'noopener'))} aria-label="Play video"><img src={(c.image || '').replace('mqdefault', 'maxresdefault')} onError={(e) => { if (c.image && e.currentTarget.src !== c.image) e.currentTarget.src = c.image; }} alt={c.title} className="h-full w-full object-cover" /><span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-xl text-primary">▶</span></button>}
          </div>
          <p className="mt-4 font-bold">{c.title}</p><Quote t={c.text} className="block text-sm text-slate-400" />
        </div>
        {/* desktop: vertical list of the other videos (scrolls when the channel has many) */}
        <div className="hidden max-h-[34rem] space-y-4 overflow-y-auto pr-1 lg:block">{b.items.map((x, i) => i !== n && (
          <button key={i} onClick={() => choose(i)} className="flex w-full items-center gap-3 rounded-xl border bg-white p-2.5 text-left">
            <Thumb x={x} className="aspect-video w-32 shrink-0 rounded-lg bg-slate-900 object-cover" />
            <span className="min-w-0"><b className="line-clamp-2 block text-sm">{x.title}</b><Quote t={x.text} className="line-clamp-2 text-xs text-slate-400" /></span>
          </button>))}</div>
        {/* mobile / tablet: slider with left-right arrows, tap a card to play it */}
        <div className="min-w-0 lg:hidden">
          <Rail small gap="gap-3">
            {b.items.map((x, i) => (
              <button key={i} onClick={() => choose(i)} aria-label={`Play: ${x.title}`} className={`flex w-[82%] shrink-0 snap-start items-center gap-3 rounded-xl border bg-white p-2.5 text-left sm:w-80 ${i === n ? 'border-primary ring-1 ring-primary' : ''}`}>
                <Thumb x={x} className="aspect-video w-24 shrink-0 rounded-lg bg-slate-900 object-cover sm:w-28" />
                <span className="min-w-0"><b className="line-clamp-2 block text-sm">{x.title}</b><Quote t={x.text} className="line-clamp-2 text-xs text-slate-400" /></span>
              </button>))}
          </Rail>
        </div>
      </div>
    </section>);
}

function ProjectForm({ b }) {
  const kinds = ['Home Automation', 'Office Automation', 'Hotel & Resort Automation', 'Real Estate / Developer Project', 'Other'];
  const [f, setF] = useState({ name: '', phone: '', subject: kinds[0], message: '' });
  const [msg, setMsg] = useState('');
  async function send(e) {
    e.preventDefault();
    const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, type: 'project' }) });
    if (r.ok) { setF({ ...f, name: '', phone: '', message: '' }); setMsg('Thank you. We will call you back.'); } else setMsg((await r.json().catch(() => ({}))).error || 'Something went wrong.');
  }
  const input = (k, label) => <label className="block text-xs font-semibold">{label}<input required className="input mt-1 py-3" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>;
  return (
    <section className={`${W} grid gap-4 py-12 lg:grid-cols-[1fr_1.7fr]`}>
      <div className="rounded-2xl bg-[#2f3030] p-6 text-white"><h2 className="mb-4 text-xl font-bold">Contact us</h2><p className="whitespace-pre-line break-words text-sm leading-8">{b.text}</p><a className="mt-4 inline-block text-sm underline" href="https://maps.google.com/?q=Plaza+A.R+Shopping+Mall+Dhanmondi+Dhaka" target="_blank" rel="noopener noreferrer">Pin in Google Map</a></div>
      <form onSubmit={send} className="space-y-4 rounded-2xl border bg-white p-6">
        <h2 className="text-xl font-bold">{b.title}</h2>
        <div className="grid gap-4 sm:grid-cols-2">{input('name', 'Full Name')}{input('phone', 'Phone Number')}</div>
        <p className="text-xs font-semibold">What project are you planning?</p>
        <div className="flex flex-wrap gap-2">{kinds.map((k) => <button type="button" key={k} onClick={() => setF({ ...f, subject: k })} className={`rounded-full border px-4 py-2 text-xs font-semibold ${f.subject === k ? 'border-primary bg-primary text-white' : ''}`}>{k}</button>)}</div>
        <label className="block text-xs font-semibold">Message<textarea required minLength={5} rows={4} className="input mt-1" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
        <button className="btn-solid w-full py-3 text-sm">Submit Project Inquiry</button>
        <p role="status" className="text-sm">{msg}</p>
      </form>
    </section>);
}

function Products({ b, cats }) {
  const [n, setN] = useState(0);
  const c = cats[n];
  return (
    <section className={`${W} py-10 text-center`}>
      <h2 className="text-3xl font-extrabold">{b.title}</h2><p className="mt-2 text-slate-400">{b.text}</p>
      <div className="my-6">
        <Rail small gap="gap-x-6" className="px-10 [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto">
          {cats.map((x, i) => <button key={x.id} type="button" onClick={(e) => { setN(i); e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' }); }} className={`shrink-0 whitespace-nowrap border-b-2 py-2 text-xs font-bold uppercase tracking-wide ${i === n ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>{x.name}</button>)}
        </Rail>
      </div>
      <div className="grid grid-cols-2 gap-4 text-left lg:grid-cols-4">{c?.products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {c && <Link href={`/category/${c.slug}`} className="mt-5 block text-sm font-semibold text-primary">View all {c.total} {c.name} ›</Link>}
      <Link href="/shop" className="btn-solid mt-4 px-6 py-3 text-sm">View All Products</Link>
    </section>);
}

export default function Home({ blocks, cats }) {
  return blocks.map((b, i) => {
    const k = b.id;
    if (k === 'hero') return (
      <section key={i} className="relative flex min-h-[480px] flex-col justify-end overflow-hidden bg-slate-800 lg:h-[720px]">
        {b.video ? <video src={b.video} poster={heroImages(b)[0]} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" /> : <HeroImages images={heroImages(b)} alt={b.title} fill />}
        <h1 className="sr-only">{b.title}</h1>
        <div className="relative flex justify-center gap-3 pb-6"><Btn href="/about">Learn More</Btn><Btn href={b.link} line>{b.button}</Btn></div>
        <div className={`${W} relative w-full pb-5`}><div className="grid grid-cols-2 gap-4 rounded-xl bg-black/50 p-5 text-white backdrop-blur lg:grid-cols-4">{blocks.find((x) => x.id === 'stats')?.items.map((s) => <div key={s.title}><p className="text-sm font-bold">{s.title}</p><p className="text-xs opacity-70">{s.text}</p></div>)}</div></div>
      </section>);
    if (k === 'logos') return (
      <section key={i} className="overflow-hidden bg-white py-6"><h2 className="mb-5 text-center text-sm font-bold uppercase tracking-[.25em] text-slate-500">{b.title}</h2>
        <div className="marquee-track flex w-max">{[...b.items, ...b.items].map((c, n) => <img key={n} src={c.image} alt={n < b.items.length ? c.title : ''} className="mx-7 h-10 w-24 object-contain" />)}</div></section>);
    if (k === 'flagship') return (
      <section key={i} className="bg-[#1d1c22] py-14 text-white"><div className={`${W} grid items-center gap-8 md:grid-cols-2`}>
        <div><p className="text-xs font-bold uppercase tracking-widest text-primary">{b.label}</p><h2 className="mt-2 text-5xl font-extrabold">{b.title}</h2><p className="mt-3 font-bold">{b.sub}</p><p className="mt-4 max-w-md text-sm leading-7 opacity-75">{b.text}</p>
          <div className="my-6 flex flex-wrap gap-2">{lines(b.features).map((x) => <span key={x} className="rounded-full border border-white/20 px-3 py-2 text-xs font-semibold">{x}</span>)}</div>
          <div className="flex flex-wrap gap-3"><Btn href={b.link}>{b.button}</Btn><Btn href="/experience-royalguardbd" line>See it in person</Btn></div></div>
        <img src={b.image} alt={b.title} className="mx-auto max-h-96 object-contain" /></div></section>);
    if (k === 'stories') return <Stories key={i} b={b} />;
    if (k === 'standard') return (
      <section key={i} className="bg-[#2f3030] pt-12 text-white"><div className={W}>
        <h2 className="text-center text-3xl font-extrabold">{b.title}</h2><p className="mx-auto mb-8 mt-3 max-w-lg text-center text-sm opacity-70">{b.text}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{b.items.map((c) => <div key={c.title} className="rounded-xl border border-white/10 bg-white/5 p-5"><span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary">✓</span><h3 className="font-bold">{c.title}</h3><p className="mt-3 text-sm leading-6 opacity-70">{c.text}</p></div>)}</div></div></section>);
    if (k === 'questions') return (
      <section key={i} className="bg-[#2f3030] py-12 text-white"><div className={W}>
        <h2 className="mb-6 text-center text-2xl font-bold">{b.title}</h2>
        <div className="grid gap-3 md:grid-cols-2">{b.items.map((c, n) => <details key={c.title} open className="rounded-xl border border-white/10 bg-white/5 p-4 md:last:col-span-2"><summary className="cursor-pointer font-bold"><span className="mr-3 text-primary">0{n + 1}</span>{c.title}</summary><p className="mt-2 pl-8 text-sm leading-6 opacity-70">{c.text}</p></details>)}</div>
        <div className="mt-8 text-center"><Btn href="/experience-royalguardbd">Visit the Experience Center</Btn></div></div></section>);
    if (k === 'products') return <Products key={i} b={b} cats={cats} />;
    if (k === 'form') return <ProjectForm key={i} b={b} />;
    return null;
  });
}
