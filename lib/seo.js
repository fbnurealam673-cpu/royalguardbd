// Small SEO helpers shared by the pages
export function siteBase(s) {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = s.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000');
  return url.replace(/\/$/, '');
}
export const absUrl = (base, path) => (!path ? undefined : /^https?:/.test(path) ? path : base + path);
export const clip = (text, n = 160) => String(text || '').replace(/\s+/g, ' ').trim().slice(0, n);

// title, description, canonical URL and share preview for one page
export const kwList = (...parts) => [...new Set(parts.flatMap((x) => String(x || '').split(',')).map((x) => x.trim()).filter(Boolean))];

export function pageMeta(s, { title, absolute, description, path, image, keywords, imageAlt }) {
  const img = image || s.ogImage || undefined;
  const full = absolute || (title ? `${title} | ${s.siteName}` : `${s.siteName} | ${s.tagline}`);
  return {
    title: absolute ? { absolute } : title,
    description,
    ...(keywords && keywords.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: s.siteName, type: 'website', locale: s.lang === 'bn' ? 'bn_BD' : 'en_US', ...(img ? { images: [imageAlt ? { url: img, alt: imageAlt } : img] } : {}) },
    twitter: { card: img ? 'summary_large_image' : 'summary', title: full, description, ...(img ? { images: [img] } : {}) },
  };
}
export const breadcrumbLd = (base, items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: base + path })),
});
