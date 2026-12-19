import { prisma } from '@/lib/prisma';
import { getBlocks } from '@/components/Blocks';
import { Stories } from '@/components/Home';
export const metadata = { title: 'Videos' };
export default async function Videos() {
  const page = await prisma.page.findUnique({ where: { slug: 'home' } }).catch(() => null);
  return <Stories b={getBlocks(page || { slug: 'home' }).find((x) => x.id === 'stories')} />;
}
