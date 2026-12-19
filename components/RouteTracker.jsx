'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// The site is a single-page app, so Facebook/TikTok need a manual "page view" on every page change.
// (GA4 and GTM detect page changes by themselves.) The first load is already counted by the pixel code.
export default function RouteTracker() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    try { window.fbq?.('track', 'PageView'); window.ttq?.page(); } catch {}
  }, [path]);
  return null;
}
