export const tk = (n) => '৳' + Number(n || 0).toLocaleString('en-US');
export const imgs = (s) => (s ? String(s).split(',').map((x) => x.trim()).filter(Boolean) : []);
export const discountOf = (p) =>
  p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
export const slugify = (s) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const toCard = (p) => ({
  id: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice,
  brand: p.brand, options: imgs(p.options), stock: p.stock, image: imgs(p.images)[0] || '/placeholder.svg', imageAlt: p.imageAlt || p.name, discount: discountOf(p),
  emi: p.emiMonthly, quote: p.priceOnRequest, points: String(p.cardPoints || '').split('\n').map((x) => x.trim()).filter(Boolean),
  warranty: [p.warrantyReplace && `${p.warrantyReplace} replacement`, p.warrantyService && `${p.warrantyService} service`].filter(Boolean).join(', '),
});
export const PLACEHOLDER = '/placeholder.svg';
// category id plus every sub and sub-sub category id (safe against parent loops)
export const treeIds = (all, id) => {
  const ids = [id];
  for (let i = 0; i < ids.length; i++) all.forEach((c) => { if (c.parentId === ids[i] && !ids.includes(c.id)) ids.push(c.id); });
  return ids;
};

// categories in tree order, each with depth (parents first, children right below them)
export const catTree = (all) => {
  const out = [];
  const walk = (parentId, depth, seen) => {
    all.filter((c) => (c.parentId ?? null) === parentId && !seen.includes(c.id))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
      .forEach((c) => { out.push({ ...c, depth }); walk(c.id, depth + 1, [...seen, c.id]); });
  };
  walk(null, 0, []);
  // anything left over (broken parent link) is shown as main so it never disappears
  all.forEach((c) => { if (!out.find((o) => o.id === c.id)) out.push({ ...c, depth: 0 }); });
  return out;
};
// <select> options: "Books & Stationery › Books" style, optionally hiding a category and its children
export const catOptions = (all, excludeId) => {
  const hide = excludeId ? treeIds(all, excludeId) : [];
  const names = Object.fromEntries(all.map((c) => [c.id, c]));
  const path = (c) => (c.parentId && names[c.parentId] && names[c.parentId] !== c ? path(names[c.parentId]) + ' › ' : '') + c.name;
  return catTree(all).filter((c) => !hide.includes(c.id)).map((c) => ({ value: c.id, label: path(c), depth: c.depth }));
};
export const waLink = (n) => {
  let d = String(n || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('01')) d = '88' + d;
  return 'https://wa.me/' + d;
};
