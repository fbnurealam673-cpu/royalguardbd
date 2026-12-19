// Small CSV reader/writer (quotes, commas/semicolons/tabs, line breaks inside cells, Excel BOM)
export function parseCSV(text) {
  text = String(text || '').replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/, 1)[0] || '';
  const delim = [',', ';', '\t'].map((d) => [d, first.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => String(x).trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => String(x).trim() !== '')) rows.push(row);
  return rows;
}

const esc = (v) => {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
// BOM first, so Excel opens Bengali text correctly
export const toCSV = (headers, rows) => '\uFEFF' + [headers, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');

export function download(name, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// CSV columns → product fields. Header names are case-insensitive; spaces/dashes = underscore.
export const PRODUCT_COLUMNS = [
  ['name', 'name', ['product_name', 'title', 'product']],
  ['category', 'category', ['categories', 'category_name']],
  ['price', 'price', ['sale_price', 'selling_price']],
  ['old_price', 'oldPrice', ['regular_price', 'compare_price', 'mrp']],
  ['brand', 'brand', []],
  ['options', 'options', ['sizes', 'variants', 'size']],
  ['images', 'images', ['image', 'image_url', 'image_urls', 'photos']],
  ['image_alt', 'imageAlt', ['alt', 'alt_text']],
  ['description', 'description', ['details']],
  ['stock', 'stock', ['quantity', 'qty']],
  ['focus_keyword', 'focusKeyword', ['focus_keywords', 'keyword']],
  ['secondary_keywords', 'secondaryKeywords', ['keywords']],
  ['meta_title', 'metaTitle', ['seo_title']],
  ['meta_description', 'metaDescription', ['seo_description']],
  ['trending', 'isTrending', ['is_trending']],
  ['featured', 'isFeatured', ['is_featured']],
  ['active', 'active', ['is_active', 'status']],
  ['slug', 'slug', []],
];
const HEADER_MAP = {};
PRODUCT_COLUMNS.forEach(([h, key, alias]) => [h, ...alias].forEach((a) => (HEADER_MAP[a] = key)));

// → { rows: [{name, price, ..., _line}], unknown: ['colname'] }
export function readProducts(text) {
  const table = parseCSV(text);
  if (table.length < 2) return { rows: [], unknown: [], missing: ['name', 'price'] };
  const keys = table[0].map((h) => HEADER_MAP[String(h).trim().toLowerCase().replace(/[\s-]+/g, '_')] || null);
  const unknown = table[0].filter((h, i) => !keys[i] && String(h).trim());
  const missing = ['name', 'price'].filter((k) => !keys.includes(k));
  const rows = table.slice(1).map((r, n) => {
    const o = { _line: n + 2 };
    keys.forEach((k, i) => { if (k && r[i] !== undefined && String(r[i]).trim() !== '') o[k] = String(r[i]).trim(); });
    return o;
  });
  return { rows, unknown, missing };
}

export const SAMPLE = {
  headers: PRODUCT_COLUMNS.map((c) => c[0]),
  rows: [
    ['Fast Charger 33W', 'Mobile & Electronics', '650', '850', 'royalguardbd', '', '/uploads/fast-charger-1.webp|/uploads/fast-charger-2.webp', 'ফাস্ট চার্জার 33W', 'টাইপ-সি পোর্ট, দ্রুত চার্জিং, ১ বছরের ওয়ারেন্টি।', '50', 'ফাস্ট চার্জার', 'টাইপ সি চার্জার, মোবাইল চার্জার', 'ফাস্ট চার্জার 33W | সেরা দামে কিনুন', 'আসল 33W ফাস্ট চার্জার, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি। এখনই অর্ডার করুন।', 'yes', 'no', 'yes', ''],
    ['Cotton T-Shirt', 'Fashion & Apparel > Mens Wear', '450', '', '', 'M, L, XL', 'https://example.com/tshirt.jpg', '', '', '100', '', '', '', '', 'no', 'yes', 'yes', ''],
  ],
};
