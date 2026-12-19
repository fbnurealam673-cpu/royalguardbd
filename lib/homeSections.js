import { prisma } from './prisma';
import { treeIds } from './utils';

// returns null until the admin has opened Product Sections once
export async function homeSections(categories) {
  if (!(await prisma.setting.findUnique({ where: { key: 'sectionsReady' } }))) return null;
  const rows = await prisma.productSection.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } });
  return Promise.all(rows.map(async (r) => {
    const where = { active: true };
    let href = '/shop';
    const ids = String(r.productIds || '').split(',').map(Number).filter(Boolean);
    if (r.source === 'manual') where.id = { in: ids };
    if (r.source === 'trending' || r.source === 'featured') {
      where[r.source === 'trending' ? 'isTrending' : 'isFeatured'] = true;
      href = '/search?filter=' + r.source;
    }
    if (r.source === 'category') {
      const c = categories.find((x) => x.id === r.categoryId);
      if (!c) return { ...r, products: [], href };
      where.categoryId = { in: treeIds(categories, c.id) };
      href = '/category/' + c.slug;
    }
    const products = await prisma.product.findMany({ where, orderBy: { id: 'desc' }, take: r.limit > 0 ? r.limit : 10 });
    return { ...r, products, href };
  }));
}
