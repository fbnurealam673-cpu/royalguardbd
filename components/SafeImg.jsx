'use client';
import { useEffect, useRef, useState } from 'react';

export const PLACEHOLDER = '/placeholder.svg';

// <img> that never shows a broken-image icon: if the file fails to load
// (deleted, wrong path, server error) it swaps to the placeholder.
export default function SafeImg({ src, alt = '', className = '', fallback = PLACEHOLDER, ...rest }) {
  const [bad, setBad] = useState(false);
  const ref = useRef(null);
  useEffect(() => { setBad(false); }, [src]);
  // the error can fire before React attaches onError (server-rendered page) — check again after mount
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0 && el.getAttribute('src')) setBad(true);
  }, [src]);
  const url = bad || !src ? fallback : src;
  return <img ref={ref} src={url} alt={bad || !src ? '' : alt} className={className} onError={() => { if (!bad) setBad(true); }} decoding="async" {...rest} />;
}
