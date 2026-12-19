import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import { toCard, treeIds } from '@/lib/utils';
import { getBlocks } from '@/components/Blocks';
import HomeView from '@/components/Home';
import { getStoryItems, withStories } from '@/lib/stories';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, { absolute: s.metaTitle || `${s.siteName} | ${s.tagline}`, description: s.metaDescription || s.footerAbout, path: '/', keywords: s.metaKeywords ? s.metaKeywords.split(',').map((x) => x.trim()).filter(Boolean) : undefined });
}

export default async function Home() {
  const [page, cats, products, stories] = await Promise.all([
    prisma.page.findUnique({ where: { slug: 'home' } }).catch(() => null),
    prisma.category.findMany({ where: { active: true, showOnHome: true }, orderBy: { sortOrder: 'asc' } }).catch(() => []),
    prisma.product.findMany({ where: { active: true }, orderBy: { id: 'desc' }, take: 200 }).catch(() => []),
    getStoryItems().catch(() => []),
  ]);
  const list = cats.filter((c) => !c.parentId).map((c) => { const all = products.filter((p) => treeIds(cats, c.id).includes(p.categoryId)); return { id: c.id, name: c.name, slug: c.slug, total: all.length, products: all.slice(0, 4).map(toCard) }; });
  return <HomeView blocks={withStories(getBlocks(page || { slug: 'home' }), stories)} cats={list} />;
}
