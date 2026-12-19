import D from './content.json';
import { prisma } from './prisma';

// Texts and images of the /affiliate page, edited in Admin → Page design edit → "affiliates".
// Saved values are merged onto the defaults in content.json: only known keys, only text values,
// so a missing / old / broken save can never break the page.
const DEFAULTS = D.affiliates;
const str = (x) => typeof x === 'string';

export function mergeAffiliate(saved) {
  const list = Array.isArray(saved) ? saved.filter((b) => b && typeof b === 'object') : [];
  return DEFAULTS.map((def) => {
    const s = list.find((b) => b.id === def.id) || {};
    const b = { ...def };
    for (const k of Object.keys(def)) if (!['id', 'type', 'items', 'itemKeys'].includes(k) && str(s[k])) b[k] = s[k];
    if (Array.isArray(def.items)) {
      b.items = Array.isArray(s.items)
        ? s.items.filter((x) => x && typeof x === 'object').slice(0, 20).map((x) => Object.fromEntries(def.itemKeys.map((k) => [k, str(x[k]) ? x[k] : ''])))
        : def.items;
    }
    return b;
  });
}

// the saved blocks of a Page row ("sections" column), or [] for an old / empty save
export function savedBlocks(sections) {
  try { const v = JSON.parse(sections || '{}'); return Array.isArray(v.blocks) && v.blocks[0]?.id ? v.blocks : []; } catch { return []; }
}

export async function getAffiliateContent() {
  let saved = [];
  try {
    const row = await prisma.page.findUnique({ where: { slug: 'affiliates' }, select: { sections: true } });
    saved = savedBlocks(row?.sections);
  } catch {}
  return Object.fromEntries(mergeAffiliate(saved).map((b) => [b.id, b]));
}

// only the site's own files or http(s) links are used as images
export const safeImage = (x) => (str(x) && /^(\/(?!\/)|https?:\/\/)/i.test(x.trim()) ? x.trim() : '');
// links typed in the dashboard: site pages, #sections, http(s), phone and email only — never javascript:
export const safeLink = (x) => (str(x) && /^(\/(?!\/)|#|https?:\/\/|tel:|mailto:)/i.test(x.trim()) ? x.trim() : '');
export const lines = (x) => (str(x) ? x.split('\n').map((l) => l.trim()).filter(Boolean) : []);
