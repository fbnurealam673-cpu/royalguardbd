import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import Blocks, { getBlocks } from '@/components/Blocks';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  return pageMeta(await getSettings(), { title: 'Career', description: 'Open positions and how to apply.', path: '/career' });
}
export default async function Career() {
  const [page, jobs] = await Promise.all([
    prisma.page.findUnique({ where: { slug: 'career' } }),
    prisma.job.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }),
  ]);
  const hero = (getBlocks(page || { slug: 'career' }) || []).filter((b) => b.type === 'hero' || b.type === 'text');
  return (
    <>
      <Blocks blocks={hero} />
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-4 text-2xl font-bold">Open positions</h2>
        {!jobs.length && <p className="text-slate-500">No open positions right now.</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((j) => (
            <Link key={j.id} href={`/career/${j.slug}`} className="rounded-xl border bg-white p-5 hover:border-primary">
              <p className="text-xs font-bold text-primary">{j.department}</p>
              <h3 className="mt-1 text-lg font-bold">{j.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{[j.type, j.location].filter(Boolean).join(', ')}</p>
              <p className="mt-4 text-sm font-semibold text-primary">View details and apply</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
