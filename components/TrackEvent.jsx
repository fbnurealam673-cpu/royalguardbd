'use client';
import { useEffect } from 'react';
import { track } from '@/lib/track';

// Fires one tracking event when it appears on screen (used by product page and order success page)
export default function TrackEvent({ event, data }) {
  useEffect(() => { track(event, data); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
