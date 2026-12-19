import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { questions } from '@/lib/jobs';
import SafeImg from '@/components/SafeImg';
import ApplyForm from './ApplyForm';

export const dynamic = 'force-dynamic';
const find = (slug) => prisma.job.findFirst({ where: { slug: decodeURIComponent(slug), active: true } });
export async function generateMetadata({ params }) {
  const j = await find(params.slug);
  return j ? { title: j.title } : {};
}
export default async function Job({ params }) {
  const j = await find(params.slug);
  if (!j) notFound();
  const facts = [['Department', j.department], ['Type', j.type], ['Location', j.location], ['Experience', j.experience], ['Salary', j.salary], ['Deadline', j.deadline]];
  const apply = <a href="#apply" className="btn-solid rounded-full px-8 py-3 text-sm">Apply now</a>;
  return (
    <>
      <div className="mx-auto grid max-w-6xl gap-8 bg-white px-4 py-8 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <nav className="text-sm text-slate-500"><Link href="/">Home</Link> / <Link href="/career">Career</Link> / {j.title}</nav>
          <p className="mt-4 text-xs font-bold text-primary">{j.department}</p>
          <h1 className="text-3xl font-extrabold md:text-4xl">{j.title}</h1>
          <dl className="mb-5 mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-slate-200 md:grid-cols-3">
            {facts.map(([k, v]) => <div key={k} className="bg-white p-4"><dt className="text-xs text-slate-400">{k}</dt><dd className="mt-1 text-sm font-semibold">{v || '—'}</dd></div>)}
          </dl>
          {apply}
          {String(j.body || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l, i) => l.startsWith('##')
            ? <h2 key={i} className="mb-2 mt-7 text-xl font-bold">{l.replace(/^#+\s*/, '')}</h2>
            : <p key={i} className="relative mt-2 pl-5 leading-7 text-slate-600 before:absolute before:left-1 before:top-3 before:h-1.5 before:w-1.5 before:rounded-full before:bg-primary">{l}</p>)}
        </div>
        {j.image && <aside className="order-first lg:order-none"><div className="lg:sticky lg:top-40"><SafeImg src={j.image} alt={`${j.title} hiring poster`} className="mx-auto w-full max-w-sm rounded-2xl" /><div className="mt-3 hidden text-center lg:block">{apply}</div></div></aside>}
      </div>
      <section id="apply" className="mx-auto max-w-3xl scroll-mt-40 px-4 py-10">
        <h2 className="mb-4 text-2xl font-bold">Apply for {j.title}</h2>
        <ApplyForm slug={j.slug} title={j.title} questions={questions(j.questions)} />
      </section>
    </>
  );
}
