// All hero images of a page block. Old saves only have "image" (one photo), new ones have "images" (a list).
// Plain helper (no 'use client') so both server pages and browser components can call it.
export const MAX_HERO_IMAGES = 10;
// only site files (/uploads/...) or https:// / http:// links are used as photos
const ok = (x) => typeof x === 'string' && /^(\/(?!\/)|https?:\/\/)/i.test(x.trim());

export function heroImages(b) {
  const list = Array.isArray(b?.images) ? b.images.filter(ok).map((x) => x.trim()) : [];
  if (list.length) return [...new Set(list)].slice(0, MAX_HERO_IMAGES);
  return ok(b?.image) ? [b.image.trim()] : [];
}
