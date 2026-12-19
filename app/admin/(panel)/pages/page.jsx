import ResourceManager from '@/components/admin/ResourceManager';
import { SYSTEM_PAGES } from '@/lib/pages';
import { prisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
export default async function Page() {
  for (const [slug, title] of Object.entries(SYSTEM_PAGES)) await prisma.page.upsert({ where: { slug }, update: {}, create: { slug, title } });
  return <ResourceManager resource="pages" />;
}
