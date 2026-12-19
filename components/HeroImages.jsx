'use client';
import { useEffect, useState } from 'react';

const MAX = 10;
const ok = (x) => typeof x === 'string' && x.trim() !== '';

// All hero images of a page block. Old saves only have "image" (one photo), new ones have "images" (a list).
export function heroImages(b) {
  const list = Array.isArray(b?.images) ? b.images.filter(ok).map((x) => x.trim()) : [];
  if (list.length) return [...new Set(list)].slice(0, MAX);
  return ok(b?.image) ? [b.image.trim()] : [];
}

// Hero photos that change by themselves every few seconds (fade), with dots to jump to a photo.
//   fill = true  → photos cover the whole hero box (home page)
//   fill = false → photo sits beside the text (other pages)
export default function HeroImages({ images, alt = '', fill = false, seconds = 5 }) {
  const n = images.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const cur = n ? i % n : 0;

  useEffect(() => {
    if (n < 2 || paused) return;
    // people who turned off animations in their phone/computer settings get no auto slide
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), seconds * 1000);
    return () => clearInterval(t);
  }, [n, paused, seconds]);

  if (!n) return null;

  const img = (src, k) => {
    const on = k === cur;
    return (
      <img
        key={src + k} src={src} alt={k === 0 ? alt : ''} aria-hidden={!on}
        loading={k === 0 ? 'eager' : 'lazy'} decoding="async"
        className={`transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-0'} ${fill ? 'absolute inset-0 h-full w-full object-cover' : 'col-start-1 row-start-1 mx-auto max-h-96 w-full rounded-xl object-contain'}`}
      />
    );
  };
  const dots = n > 1 && (
    <div className={`z-10 flex justify-center gap-1.5 ${fill ? 'absolute left-1/2 top-4 -translate-x-1/2' : 'mt-3'}`}>
      {images.map((_, k) => (
        <button key={k} type="button" aria-label={`Photo ${k + 1}`} aria-current={k === cur} onClick={() => setI(k)}
          className={`h-1.5 rounded-full transition-all ${k === cur ? 'w-5 bg-primary' : `w-1.5 ${fill ? 'bg-white/70' : 'bg-slate-300'}`}`} />
      ))}
    </div>
  );
  const hold = { onMouseEnter: () => setPaused(true), onMouseLeave: () => setPaused(false) };

  if (fill) return <div className="absolute inset-0" {...hold}>{images.map(img)}{dots}</div>;
  // every photo sits in the same grid cell, so the box keeps the tallest photo's height and nothing jumps
  return <div {...hold}><div className="grid">{images.map(img)}</div>{dots}</div>;
}
