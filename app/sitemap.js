import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { siteBase } from '@/lib/seo';
export const dynamic = 'force-dynamic';

// Submit https://yourdomain.com/sitemap.xml in Google Search Console
export default async function sitemap() {
  const s = await getSettings();
  const base = siteBase(s);
  const list = [{ url: base, changeFrequency: 'daily', priority: 1 }, { url: `${base}/compare`, changeFrequency: 'monthly', priority: 0.4 }];
  try {
    const [cats, products, pages] = await Promise.all([
      prisma.category.findMany({ where: { active: true }, select: { slug: true } }),
      prisma.product.findMany({ where: { active: true }, select: { slug: true, createdAt: true }, orderBy: { id: 'desc' }, take: 5000 }),
      prisma.page.findMany({ where: { active: true, slug: { not: 'home' } }, select: { slug: true } }),
    ]);
    pages.forEach((p) => list.push({ url: `${base}/${p.slug === 'experience' ? 'experience-royalguardbd' : p.slug}`, changeFrequency: 'monthly', priority: 0.6 }));
    cats.forEach((c) => list.push({ url: `${base}/category/${c.slug}`, changeFrequency: 'weekly', priority: 0.7 }));
    products.forEach((p) => list.push({ url: `${base}/product/${p.slug}`, lastModified: p.createdAt, changeFrequency: 'weekly', priority: 0.8 }));
  } catch {}
  return list;
}
