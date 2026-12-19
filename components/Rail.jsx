'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// horizontal slider. Arrows only appear when there is something to scroll to in that direction.
// small = compact arrows shown on every screen size (used by the category strip)
export default function Rail({ children, gap = 'gap-3', small = false, onScroll, className = '' }) {
  const ref = useRef(null);
  const [can, setCan] = useState({ l: false, r: false });
  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCan({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    check();
    const el = ref.current;
    if (!el) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    ro?.observe(el);
    Array.from(el.children).forEach((c) => ro?.observe(c));
    window.addEventListener('resize', check);
    return () => { ro?.disconnect(); window.removeEventListener('resize', check); };
  }, [check, children]);
  const move = (d) => ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  const btn = `absolute top-1/2 z-20 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-slate-100 transition hover:bg-slate-50 ${small ? 'flex h-8 w-8' : 'hidden h-8 w-8 md:flex'}`;
  return (
    <div className="relative">
      <div ref={ref} onScroll={() => { check(); onScroll?.(); }} className={`no-scrollbar flex snap-x overflow-x-auto pb-1 ${gap} ${className}`}>{children}</div>
      {can.l && <button aria-label="Previous" onClick={() => move(-1)} className={`${btn} left-1 sm:left-3`}><ChevronLeft size={16} /></button>}
      {can.r && <button aria-label="Next" onClick={() => move(1)} className={`${btn} right-1 sm:right-3`}><ChevronRight size={16} /></button>}
    </div>
  );
}
