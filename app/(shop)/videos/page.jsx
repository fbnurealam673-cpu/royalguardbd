import { prisma } from '@/lib/prisma';
import { getBlocks } from '@/components/Blocks';
import { Stories } from '@/components/Home';
import { getStoryItems, withStories } from '@/lib/stories';
export const metadata = { title: 'Videos' };
export default async function Videos() {
  const [page, stories] = await Promise.all([
    prisma.page.findUnique({ where: { slug: 'home' } }).catch(() => null),
    getStoryItems().catch(() => []),
  ]);
  const b = withStories(getBlocks(page || { slug: 'home' }), stories)?.find((x) => x.id === 'stories');
  return b ? <Stories b={b} /> : null;
}
