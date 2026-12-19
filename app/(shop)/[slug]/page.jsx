import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { pageMeta, siteBase, breadcrumbLd, kwList } from '@/lib/seo';
import { toCard } from '@/lib/utils';
import PageSections from '@/components/PageSections';
import InquiryForm from '@/components/InquiryForm';
import JsonLd from '@/components/JsonLd';
import { SYSTEM_PAGES, FORM_PAGES } from '@/lib/pages';
import Section from '@/components/Section';
import Blocks, { getBlocks } from '@/components/Blocks';
// system pages work even before they are saved in the database
const find = async (slug) => {
  const row = await prisma.page.findUnique({ where: { slug } });
  if (row) return row.active ? row : null;
  return Object.hasOwn(SYSTEM_PAGES, slug) ? { slug, title: SYSTEM_PAGES[slug] } : null;
};
export async function generateMetadata({ params }) {
  const [s, p] = await Promise.all([getSettings(), find(params.slug)]);
  return p ? pageMeta(s, { title: p.metaTitle || p.title, description: p.metaDescription || s.footerAbout, path: '/' + p.slug, image: p.ogImage || undefined, keywords: kwList(p.focusKeyword, p.secondaryKeywords) }) : {};
}
export default async function Page({ params }) {
  const [p, s] = await Promise.all([find(params.slug), getSettings()]);
  if (!p) notFound();
  const products = p.slug === 'shop' ? await prisma.product.findMany({ where: { active: true }, orderBy: { id: 'desc' }, take: 200 }) : [];
  const cats = p.slug === 'shop' ? await prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }) : [];
  const groups = cats.map((c) => ({ ...c, list: products.filter((x) => x.categoryId === c.id).map(toCard) })).filter((c) => c.list.length);
  const formType = FORM_PAGES[p.slug];
  const base = siteBase(s);
  const blocks = p.slug === 'home' ? null : getBlocks(p);
  if (blocks) return <><JsonLd data={breadcrumbLd(base, [['Home', '/'], [p.title, '/' + p.slug]])} /><Blocks blocks={blocks} form={formType} /></>;
  return (
    <>
      <JsonLd data={breadcrumbLd(base, [['Home', '/'], [p.title, '/' + p.slug]])} />
      <h1 className="mx-auto max-w-7xl px-4 pt-6 text-3xl font-bold">{p.title}</h1>
      {p.slug === 'contact' && (
        <address className="mx-auto max-w-7xl space-y-1 px-4 pt-4 not-italic">
          <p>{s.address}</p><p><a href={`tel:${String(s.phone).replace(/[^0-9+]/g, '')}`}>{s.phone}</a>{s.phone2 ? ` · ${s.phone2}` : ''}</p><p><a href={`mailto:${s.email}`}>{s.email}</a></p>
          {s.openingHours && <p>{s.openingHours}</p>}{s.mapUrl && <p><a className="text-primary underline" href={s.mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>}
        </address>
      )}
      <PageSections data={p.sections} />
      {formType && <div className="mx-auto max-w-3xl px-4 py-8"><InquiryForm type={formType} /></div>}
      {groups.length > 0 && <nav className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 pt-4">{groups.map((c) => <a key={c.id} href={`#${c.slug}`} className="btn-outline rounded-full px-4 py-1.5 text-xs">{c.name}</a>)}</nav>}
      {groups.map((c) => <div key={c.id} id={c.slug} className="scroll-mt-32"><Section title={c.name} href={`/category/${c.slug}`} products={c.list} /></div>)}
    </>
  );
}
