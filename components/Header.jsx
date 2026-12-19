'use client';
import SafeImg from '@/components/SafeImg';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Search, ShoppingCart, Menu, X, User, Package, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { useCart } from './CartProvider';
import Rail from './Rail';
import AuthModal from './AuthModal';
import { MegaMenu, MobileTree } from './CategoryMenu';

const size = (v, d) => Math.min(120, Math.max(20, Number(v) || d));

export default function Header({ siteName, logo, marquee, phone, logoHeight, logoHeightMobile, categories, menu = [], meetingText, meetingLink }) {
  const [q, setQ] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [drop, setDrop] = useState(null);
  const [mega, setMega] = useState(false);
  const [auth, setAuth] = useState(false);
  const [me, setMe] = useState(null);
  const { count } = useCart();
  const router = useRouter();
  const path = usePathname();
  const headerRef = useRef(null);
  // mobile page bar: left/right arrows appear only when there is more to scroll
  const barRef = useRef(null);
  const [arrows, setArrows] = useState({ l: false, r: false });
  const checkBar = () => {
    const el = barRef.current;
    if (!el) return;
    setArrows({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  const slide = (dir) => barRef.current?.scrollBy({ left: dir * Math.max(120, barRef.current.clientWidth * 0.7), behavior: 'smooth' });
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    el.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    checkBar();
    const ro = new ResizeObserver(checkBar);
    ro.observe(el);
    return () => ro.disconnect();
  }, [path, menu.length]);
  const [height, setHeight] = useState(130);
  useEffect(() => {
    const el = headerRef.current;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // top menu: plain links, plus dropdown groups (items sharing a groupName)
  const top = [];
  menu.forEach((m) => {
    if (!m.groupName) return top.push(m);
    const g = top.find((x) => x.group === m.groupName);
    g ? g.items.push(m) : top.push({ group: m.groupName, items: [m] });
  });
  const main = categories.filter((c) => !c.parentId && c.inMenu);
  const picked = categories.filter((c) => c.inNav);
  const bar = picked.length ? picked : main;
  const subs = (c) => categories.filter((x) => x.parentId === c.id);

  useEffect(() => { fetch('/api/auth').then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {}); }, []);
  useEffect(() => { setDrawer(false); setDrop(null); setMega(false); }, [path]);

  const go = (e) => { e.preventDefault(); if (q.trim()) router.push('/search?q=' + encodeURIComponent(q.trim())); };
  const account = () => (me ? router.push('/track') : setAuth(true));
  const search = (
    <form onSubmit={go} className="relative w-full">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-4 pr-11 text-base outline-none focus:border-primary md:text-sm" />
      <button aria-label="Search" className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white"><Search size={15} /></button>
    </form>
  );

  return (
    <>
      <div aria-hidden="true" style={{ height }} />
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-6 sm:px-4 md:py-4">
          <button aria-label="Menu" onClick={() => setDrawer(true)} className="-ml-1 p-1 lg:hidden"><Menu size={22} /></button>
          <Link href="/" className="min-w-0 shrink">
            {logo ? <span className="block [&>img]:h-[var(--lm)] md:[&>img]:h-[var(--ld)]" style={{ '--lm': `${size(logoHeightMobile, 36)}px`, '--ld': `${size(logoHeight, 48)}px` }}><SafeImg src={logo} alt={siteName} className="w-auto max-w-[45vw] object-contain md:max-w-xs" /></span> : <span className="block truncate text-xl font-bold text-primary sm:text-2xl">{siteName}</span>}
          </Link>
          <div className="mx-auto hidden w-full max-w-3xl md:block">{search}</div>
          <a href={`tel:${String(phone).replace(/[^0-9+]/g, '')}`} className="ml-auto whitespace-nowrap text-sm font-bold text-primary"><span className="hidden sm:inline">{phone}</span><Phone size={19} aria-label="Call" className="sm:hidden" /></a>
          <Link href="/cart" className="btn-solid relative rounded-full px-3 py-2 text-xs">
            <span>Cart</span><ShoppingCart size={16} />
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px]">{count}</span>}
          </Link>
          {meetingText && <Link href={meetingLink || '/book-meeting'} className="btn-solid hidden px-4 py-2.5 text-sm md:inline-flex">{meetingText}</Link>}
        </div>
        <nav className="relative border-t border-slate-100">
          <div className="mx-auto flex max-w-7xl items-center gap-3 whitespace-nowrap px-3 py-0 text-xs md:py-1.5 sm:px-4 sm:text-sm">
            <button aria-expanded={mega} onClick={() => { setDrop(null); if (window.innerWidth < 1024) setDrawer(true); else setMega(!mega); }} className="btn-solid hidden shrink-0 rounded-full px-4 py-1.5 text-sm md:inline-flex"><Menu size={14} /> Categories {mega ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>
            <div className="relative flex min-w-0 flex-1 items-center lg:hidden">
              {arrows.l && (
                <button type="button" aria-label="Scroll pages left" onClick={() => slide(-1)} className="absolute left-0 z-10 flex h-full items-center bg-gradient-to-r from-white via-white to-transparent pr-3 text-slate-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm"><ChevronLeft size={16} /></span>
                </button>
              )}
              <div ref={barRef} onScroll={checkBar} className="no-scrollbar -mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scroll-smooth">
                {menu.map((m) => {
                  const on = path === m.link;
                  return <Link key={m.id} href={m.link} aria-current={on ? 'page' : undefined} className={`shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${on ? 'border-primary text-primary' : 'border-transparent text-slate-700'}`}>{m.label}</Link>;
                })}
              </div>
              {arrows.r && (
                <button type="button" aria-label="Scroll pages right" onClick={() => slide(1)} className="absolute right-0 z-10 flex h-full items-center bg-gradient-to-l from-white via-white to-transparent pl-3 text-slate-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm"><ChevronRight size={16} /></span>
                </button>
              )}
            </div>
            <div className="hidden min-w-0 flex-1 items-center justify-between lg:flex">
              {top.map((m) => m.items ? (
                <span key={m.group} className="group relative">
                  <button type="button" className="flex items-center gap-1 py-3 group-hover:text-primary">{m.group}<ChevronDown size={14} /></button>
                  <span className="invisible absolute left-0 top-full z-[60] w-60 rounded-xl border bg-white p-2 opacity-0 shadow-lg group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {m.items.map((i) => <Link key={i.id} href={i.link} className="block rounded px-3 py-2.5 hover:bg-slate-50 hover:text-primary">{i.label}</Link>)}
                  </span>
                </span>
              ) : <Link key={m.id} href={m.link} className={`border-b-2 py-3 hover:text-primary ${path === m.link ? 'border-primary text-primary' : 'border-transparent'}`}>{m.label}</Link>)}
            </div>
          </div>
          {mega && (
            <>
              <div className="fixed inset-0 -z-10" onClick={() => setMega(false)} />
              <div className="absolute inset-x-0 top-full mx-auto hidden h-0 max-w-7xl px-4 md:block">
                <MegaMenu all={categories} roots={main} />
              </div>
            </>
          )}
        </nav>
      </header>
      {drop && (
        <div style={{ top: drop.top, left: Math.max(8, drop.left) }} className="fixed z-[60] w-48 rounded-lg border bg-white py-1 shadow-lg">
          {subs(drop.c).map((s) => <Link key={s.slug} href={`/category/${s.slug}`} onClick={() => setDrop(null)} className="block px-3 py-2 text-sm hover:bg-slate-50">{s.name}</Link>)}
        </div>
      )}
      {drawer && (
        <div className="fixed inset-0 z-[70] bg-black/50" onClick={() => setDrawer(false)}>
          <aside className="h-full w-80 max-w-[88%] overflow-y-auto bg-white px-4 py-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <Link href="/" className="min-w-0">
                {logo ? <SafeImg src={logo} alt={siteName} className="h-9 w-auto max-w-[200px] object-contain" /> : <span className="block truncate text-xl font-bold text-primary">{siteName}</span>}
              </Link>
              <button aria-label="Close" onClick={() => setDrawer(false)} className="p-1"><X size={22} /></button>
            </div>
            <form onSubmit={(e) => { go(e); setDrawer(false); }} className="relative mb-5">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for smart gadgets..." className="w-full rounded-full bg-slate-100 py-3 pl-4 pr-11 text-base outline-none focus:ring-2 focus:ring-primary/30" />
              <button aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><Search size={16} /></button>
            </form>
            <p className="mb-1 px-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">Categories</p>
            <MobileTree all={categories} list={main} icons />
            {meetingText && (
              <div className="mt-5 border-t pt-4">
                <Link href={meetingLink || '/book-meeting'} className="btn-solid w-full py-2.5 text-sm">{meetingText}</Link>
              </div>
            )}
          </aside>
        </div>
      )}
      {auth && <AuthModal onClose={() => setAuth(false)} onDone={(u) => { setMe(u); setAuth(false); }} />}
    </>
  );
}
