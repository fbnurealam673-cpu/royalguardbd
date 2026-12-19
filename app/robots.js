import { getSettings } from '@/lib/settings';
import { siteBase } from '@/lib/seo';
export const dynamic = 'force-dynamic';

export default async function robots() {
  const s = await getSettings();
  const base = siteBase(s);
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/cart', '/checkout', '/track', '/order-success'] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
