import ResourceManager from '@/components/admin/ResourceManager';
import { prisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';

// first visit: copy what the home page already shows, so each one can be edited or removed
async function init() {
  if (await prisma.setting.findUnique({ where: { key: 'sectionsReady' } })) return;
  const cats = await prisma.category.findMany({ where: { active: true, showOnHome: true }, orderBy: { sortOrder: 'asc' } });
  const rows = [
    { title: 'ট্রেন্ডিং', source: 'trending' },
    { title: 'ফিচার্ড প্রোডাক্ট', source: 'featured' },
    ...cats.map((c) => ({ title: c.name, source: 'category', categoryId: c.id })),
  ].map((r, i) => ({ ...r, sortOrder: i + 1 }));
  await prisma.$transaction([
    prisma.setting.create({ data: { key: 'sectionsReady', value: '1' } }),
    prisma.productSection.createMany({ data: rows }),
  ]);
}

export default async function Page() {
  await init();
  return <ResourceManager resource="sections" />;
}
