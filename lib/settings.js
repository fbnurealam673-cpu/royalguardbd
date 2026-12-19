import { cache } from 'react';
import { prisma } from './prisma';
import DEFAULTS from './defaults.json';

export { DEFAULTS };

export const getSettings = cache(async () => {
  try {
    const rows = await prisma.setting.findMany();
    const o = { ...DEFAULTS };
    rows.forEach((r) => (o[r.key] = r.value));
    return o;
  } catch (e) {
    return { ...DEFAULTS };
  }
});

export function hexToRgb(hex, darken = 0) {
  let h = (hex || '#1d4ed8').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16) || 0;
  const f = 1 - darken;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f)).join(' ');
}
