'use client';
import { useEffect } from 'react';

// ?ref=CODE on any link is remembered for 30 days, so the referral is recorded in the ambassador's name
export default function RefCapture() {
  useEffect(() => {
    try {
      const c = new URLSearchParams(location.search).get('ref');
      if (c && /^[A-Za-z0-9]{4,12}$/.test(c)) document.cookie = `aff_ref=${c.toUpperCase()}; max-age=2592000; path=/; samesite=lax`;
    } catch {}
  }, []);
  return null;
}
