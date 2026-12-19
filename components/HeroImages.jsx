'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Hero photo slider: changes by itself every few seconds (fade), with ◀ ▶ arrows,
// dots, finger swipe on phones and ← → keys on computers.
//   fill = true  → photos cover the whole hero box (home page)
//   fill = false → photo sits beside / under the text (other pages)
export default function HeroImages({ images, alt = '', fill = false, seconds = 5 }) {
  const n = images.length;
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [still, setStill] = useState(false); // phone/computer set to "reduce motion"
  const touch = useRef(null);
  const cur = n ? i % n : 0;
  const go = (d) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!m) return;
    setStill(m.matches);
    const on = (e) => setStill(e.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);

  // one timer per photo: after an arrow / dot / swipe the next auto change waits a full interval again
  useEffect(() => {
    if (n < 2 || hover || still) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), seconds * 1000);
    return () => clearTimeout(t);
  }, [cur, n, hover, still, seconds]);

  if (!n) return null;
  const many = n > 1;

  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; setHover(true); };
  const onTouchEnd = (e) => {
    const s = touch.current; touch.current = null; setHover(false);
    if (!s || !many) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); // sideways swipe only, page scroll still works
  };
  const onKeyDown = (e) => {
    if (!many) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  };

  const img = (src, k) => {
    const on = k === cur;
    return (
      <img
        key={src + k} src={src} alt={on ? alt : ''} aria-hidden={!on} draggable={false}
        loading={k === 0 ? 'eager' : 'lazy'} decoding="async"
        className={`select-none transition-opacity duration-700 ${on ? 'opacity-100' : 'pointer-events-none opacity-0'} ${fill
          ? 'absolute inset-0 h-full w-full object-cover'
          : 'col-start-1 row-start-1 mx-auto max-h-64 w-full rounded-xl object-contain sm:max-h-80 md:max-h-96'}`}
      />
    );
  };

  const arrow = 'absolute z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md ring-1 ring-black/5 transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:h-11 sm:w-11';
  // home: arrows a bit above the middle on phones, so they never sit on the buttons / stats box at the bottom
  const arrowY = fill ? 'top-1/3 lg:top-1/2' : 'top-1/2';
  const arrows = many && (
    <>
      <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className={`${arrow} ${arrowY} left-2 sm:left-4`}><ChevronLeft size={20} /></button>
      <button type="button" aria-label="Next photo" onClick={() => go(1)} className={`${arrow} ${arrowY} right-2 sm:right-4`}><ChevronRight size={20} /></button>
    </>
  );
  const dots = many && (
    <div className={`z-10 flex justify-center gap-1.5 ${fill ? 'absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/25 px-2 py-1.5' : 'mt-3'}`}>
      {images.map((_, k) => (
        <button key={k} type="button" aria-label={`Photo ${k + 1} of ${n}`} aria-current={k === cur ? 'true' : undefined} onClick={() => setI(k)}
          className={`h-2 rounded-full transition-all ${k === cur ? 'w-6 bg-primary' : `w-2 ${fill ? 'bg-white/80 hover:bg-white' : 'bg-slate-300 hover:bg-slate-400'}`}`} />
      ))}
    </div>
  );
  const box = {
    role: many ? 'region' : undefined, 'aria-roledescription': many ? 'carousel' : undefined, 'aria-label': many ? 'Photos' : undefined,
    onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false),
    onTouchStart, onTouchEnd, onTouchCancel: () => { touch.current = null; setHover(false); }, onKeyDown,
  };

  if (fill) return <div className="absolute inset-0 touch-pan-y" {...box}>{images.map(img)}{arrows}{dots}</div>;
  // every photo sits in the same grid cell, so the box keeps the tallest photo's height and nothing jumps
  return (
    <div className="min-w-0" {...box}>
      <div className="relative touch-pan-y"><div className="grid">{images.map(img)}</div>{arrows}</div>
      {dots}
    </div>
  );
}
