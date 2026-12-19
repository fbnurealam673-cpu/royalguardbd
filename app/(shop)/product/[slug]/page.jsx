import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { toCard, imgs, discountOf, waLink } from '@/lib/utils';
import ProductDetail from '@/components/ProductDetail';
import SafeImg from '@/components/SafeImg';
import InquiryForm from '@/components/InquiryForm';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import JsonLd from '@/components/JsonLd';
import { getSettings } from '@/lib/settings';
import { pageMeta, clip, siteBase, absUrl, breadcrumbLd, kwList } from '@/lib/seo';

const parseAlts = (s) => { try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };

export async function generateMetadata({ params }) {
  const p = await prisma.product.findUnique({ where: { slug: decodeURIComponent(params.slug) } }).catch(() => null);
  if (!p || !p.active) return {};
  const s = await getSettings();
  return pageMeta(s, {
    title: p.name,
    absolute: p.metaTitle || undefined,
    description: clip(p.metaDescription || p.description || `${p.name} — buy at the best price`),
    path: `/product/${p.slug}`,
    image: imgs(p.images)[0],
    imageAlt: p.imageAlt || p.name,
    keywords: kwList(p.focusKeyword, p.secondaryKeywords),
  });
}

export default async function ProductPage({ params }) {
  const p = await prisma.product.findUnique({ where: { slug: decodeURIComponent(params.slug) }, include: { category: true } });
  if (!p || !p.active) notFound();
  const related = p.categoryId
    ? await prisma.product.findMany({ where: { categoryId: p.categoryId, active: true, id: { not: p.id } }, take: 5, orderBy: { id: 'desc' } })
    : [];
  const card = toCard(p);
  const images = imgs(p.images);
  const s = await getSettings();
  const base = siteBase(s);
  const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const pairs = (v) => lines(v).map((l) => { const [h, ...t] = l.split('|'); return [h.trim(), t.join('|').trim()]; });
  const after = pairs(p.afterSales);
  const productLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: String(p.id),
    description: clip(p.metaDescription || p.description || p.name, 5000),
    ...(images.length ? { image: images.map((u) => absUrl(base, u)) } : {}),
    ...(kwList(p.focusKeyword, p.secondaryKeywords).length ? { keywords: kwList(p.focusKeyword, p.secondaryKeywords).join(', ') } : {}),
    ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
    offers: { '@type': 'Offer', url: `${base}/product/${p.slug}`, priceCurrency: 'BDT', price: p.price, itemCondition: 'https://schema.org/NewCondition', availability: `https://schema.org/${p.stock > 0 ? 'InStock' : 'OutOfStock'}` },
  };
  const crumbs = [['Home', '/'], ...(p.category ? [[p.category.name, `/category/${p.category.slug}`]] : []), [p.name, `/product/${p.slug}`]];
  return (
    <>
      <JsonLd data={[productLd, breadcrumbLd(base, crumbs)]} />
      <ProductDetail
        key={p.id}
        p={{ id: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice, brand: p.brand, options: card.options, description: p.description, stock: p.stock, image: card.image, imageAlt: p.imageAlt, imageAlts: parseAlts(p.imageAlts), discount: discountOf(p), emi: p.emiMonthly, quote: p.priceOnRequest, tagline: p.tagline, headline: p.headline, badge: p.badge, warrantyReplace: p.warrantyReplace, warrantyService: p.warrantyService, installNote: lines(p.installNote), highlights: pairs(p.highlights), dayToDay: pairs(p.dayToDay) }}
        images={images.length ? images : ['/placeholder.svg']}
        category={p.category && { name: p.category.name, slug: p.category.slug }}
        whatsapp={waLink(s.whatsapp)}
      />
      <div className="mx-auto max-w-[1228px] space-y-12 px-4 py-12">
        {p.detailImage && <section><h2 className="mb-4 text-2xl font-extrabold">In detail</h2><SafeImg src={p.detailImage} alt={`${p.name} details`} className="mx-auto w-full max-w-md rounded-xl" /></section>}
        {after.length > 0 && (
          <section>
            <h2 className="text-2xl font-extrabold">After-sales coverage</h2>
            <p className="mt-1 text-sm text-slate-500">Exactly what stands behind this product, stated before you buy.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">{after.map(([h, t]) => <div key={h} className="rounded-xl border bg-white p-4"><h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{h}</h3><p className="mt-2 text-sm font-bold text-green-700">{t}</p></div>)}</div>
            <Link href="/transparency" className="mt-4 inline-block text-sm font-semibold text-primary">How we grade what we sell</Link>
          </section>
        )}
        {related.length > 0 && (
          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-2xl font-extrabold">You may also like</h2>{p.category && <Link href={`/category/${p.category.slug}`} className="text-sm font-semibold text-primary">View All {p.category.name}</Link>}</div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{related.slice(0, 4).map((r) => <ProductCard key={r.id} compact p={{ ...toCard(r), points: [], warranty: '', emi: null }} />)}</div>
          </section>
        )}
      </div>
      <section id="inquiry" className="scroll-mt-40 bg-primary py-12">
        <div className="mx-auto grid max-w-[1228px] gap-8 px-4 lg:grid-cols-2">
          <div className="min-w-0 text-white">
            <h2 className="text-3xl font-extrabold">Have a Project in Mind?</h2>
            <p className="mt-4 leading-7">Whether it is a single smart home or a commercial security overhaul, our experts are here to design it for you.</p>
            <div className="mt-6 space-y-2 break-words border-t border-white/30 pt-5 text-sm"><h3 className="text-lg font-bold">Brand Outlet</h3><p>{s.address}</p><p>{[s.phone2, s.phone].filter(Boolean).join(', ')}</p>{s.openingHours && <p>{s.openingHours}</p>}</div>
          </div>
          <InquiryForm type="project" />
        </div>
      </section>
    </>
  );
}
