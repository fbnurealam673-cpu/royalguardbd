import InquiryForm from './InquiryForm';
import HeroImages from './HeroImages';
import { heroImages } from '@/lib/heroImages';
import D from '@/lib/content.json';

export function getBlocks(page) {
  try { const v = JSON.parse(page.sections); if (Array.isArray(v?.blocks) && (page.slug !== 'home' || v.blocks[0]?.id)) return v.blocks; } catch {}
  return D[page.slug] || null;
}
const wrap = 'mx-auto max-w-6xl px-4';
export default function Blocks({ blocks, form, products }) {
  return blocks.map((b, i) => {
    if (b.type === 'hero') { const pics = heroImages(b); return (
      <section key={i} className={b.dark === 'yes' ? 'bg-slate-900 py-14 text-white' : 'pt-10'}>
        <div className={`${wrap} grid items-center gap-8 ${pics.length ? 'md:grid-cols-2' : ''}`}><div><h1 className="text-3xl font-extrabold md:text-5xl">{b.title}</h1><p className="mt-4 max-w-2xl whitespace-pre-line leading-7 opacity-80">{b.text}</p>{b.button && <a href={b.link} className="btn-solid mt-6 rounded-full px-6 py-3">{b.button}</a>}</div>{pics.length > 0 && <HeroImages images={pics} alt={b.title} />}</div>
      </section>); }
    if (b.type === 'cards') return (
      <section key={i} className={`${wrap} py-8`}>
        {b.title && <h2 className="mb-4 text-2xl font-bold">{b.title}</h2>}
        <div className={`grid gap-4 ${b.items?.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-4' : ''}`}>
          {b.items?.map((c, k) => {
            const Tag = c.link ? 'a' : 'div';
            return <Tag key={k} href={c.link || undefined} className="min-w-0 break-words rounded-xl border bg-white p-5">{c.image && <img src={c.image} alt={c.title} loading="lazy" className="mb-3 aspect-video w-full rounded-lg object-cover" />}<h3 className="text-lg font-bold">{c.title}</h3><p className="mt-2 whitespace-pre-line text-sm text-slate-500">{c.text}</p></Tag>;
          })}
        </div>
      </section>);
    if (b.type === 'logos') return (
      <section key={i} className={`${wrap} py-8 text-center`}><h2 className="mb-5 text-2xl font-bold">{b.title}</h2>
        <div className="grid grid-cols-3 items-center gap-3 sm:grid-cols-4 lg:grid-cols-8">{b.items?.map((c, k) => <img key={k} src={c.image} alt={c.title} loading="lazy" className="h-16 w-full rounded-lg border bg-white object-contain p-2" />)}</div></section>);
    if (b.type === 'products') return <div key={i}><div className={`${wrap} pt-8`}><h2 className="text-2xl font-bold">{b.title}</h2><p className="text-slate-500">{b.text}</p></div>{products}</div>;
    if (b.type === 'form') return (
      <section key={i} className={`${wrap} py-8`}>
        <div className="grid gap-8 rounded-2xl border bg-white p-5 md:grid-cols-2 md:p-10">
          <div><h2 className="text-2xl font-bold">{b.title}</h2><p className="mt-3 whitespace-pre-line leading-7">{b.text}</p></div>
          {form && <InquiryForm type={form} />}
        </div>
      </section>);
    return <section key={i} className={`${wrap} py-4`}><h2 className="text-xl font-bold">{b.title}</h2><p className="mt-3 max-w-3xl whitespace-pre-line leading-7 text-slate-600">{b.text}</p></section>;
  });
}
