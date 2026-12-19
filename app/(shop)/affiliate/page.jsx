import Link from 'next/link';
import { Percent, Gift, BarChart3, ArrowRight, Check, Users, Link2, ShieldCheck, CircleCheck, CreditCard, Info, Plus, X } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import SafeImg from '@/components/SafeImg';
import AffiliateForm from '@/components/AffiliateForm';
import { getAffiliateContent, safeImage, safeLink, lines } from '@/lib/affiliateContent';

export const dynamic = 'force-dynamic'; // dashboard changes show on the next page load

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, { title: 'Affiliate Programme', description: 'Recommend RoyalGuardBD to friends and family and earn up to 6% of what they pay, up to ৳1,00,000 per referred customer.', path: '/affiliate' });
}

const W = 'mx-auto max-w-5xl px-4';
const Eyebrow = ({ children, className = '' }) => <p className={`text-[11px] font-bold uppercase tracking-[.18em] text-primary ${className}`}>{children}</p>;
const Pink = ({ children }) => <span className="text-primary">{children}</span>;
const Cta = ({ href, children, className = '' }) => <Link href={href} className={`btn-solid rounded-full px-7 py-3.5 text-sm font-bold shadow-lg shadow-primary/30 ${className}`}>{children} <ArrowRight size={15} /></Link>;

const RATES = [['৳10,000', '৳600', '৳400'], ['৳20,000', '৳1,200', '৳800'], ['৳50,000', '৳3,000', '৳2,000'], ['৳1,00,000', '৳6,000', '৳4,000']];

export default async function AffiliatePage() {
  const [s, c] = await Promise.all([getSettings(), getAffiliateContent()]);
  const call = s.phone2 || s.phone;
  // a picture from Page design edit wins; the older Settings → "Affiliate page images" one is the fallback
  const pic = (a, b) => safeImage(a) || safeImage(b);
  const { hero, ambassadors: amb, why, band, rates, ways, fair, pros, friend, faq, join } = c;
  const rowFallback = [s.affLockImage, '', '', s.affSwitchImage, ''];
  const ROWS = why.items.map((r, i) => ({ ...r, n: String(i + 1).padStart(2, '0'), href: safeLink(r.link), image: pic(r.image, rowFallback[i]), checks: lines(r.checks) }));
  const FAQ = faq.items.filter((x) => x.title).map((x) => [x.title, x.text.replaceAll('{phone}', call || '').replaceAll('{email}', s.email ? ` or write to ${s.email}` : '')]);
  const HERO_ICONS = [Percent, Gift, BarChart3];
  const WAY_ICONS = [Users, Link2, Percent];

  return (
    <div className="bg-white text-slate-700">
      {/* HERO */}
      <section className="relative overflow-hidden border-b-4 border-primary bg-[#131f3b] text-white">
        <div className="pointer-events-none absolute -right-40 top-1/2 hidden h-[640px] w-[640px] -translate-y-1/2 rounded-full border border-white/10 lg:block" />
        <div className="pointer-events-none absolute -right-14 top-1/2 hidden h-[470px] w-[470px] -translate-y-1/2 rounded-full border border-white/10 lg:block" />
        <div className={`${W} relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr]`}>
          <div>
            {hero.eyebrow && <Eyebrow className="!text-primary/90 brightness-150">{hero.eyebrow}</Eyebrow>}
            {hero.lead && <p className="mt-4 text-2xl font-semibold text-slate-300">{hero.lead}</p>}
            <p className="-ml-1 text-[3.6rem] font-black leading-none tracking-tight sm:text-[6rem] lg:text-[7rem]"><span className="tint">৳</span>1,00,000</p>
            <h1 className="mt-3 text-xl font-bold sm:text-2xl">{hero.title}</h1>
            {hero.bangla && <p className="mt-6 border-l-2 border-primary pl-4 text-base">{hero.bangla}</p>}
            <div className="my-7 border-t border-white/10" />
            <div className="grid gap-5 sm:grid-cols-3">
              {hero.items.filter((x) => x.title || x.text).slice(0, 3).map((x, k) => [HERO_ICONS[k], x.title, x.text]).map(([Icon, t, d]) => (
                <div key={t + d} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary brightness-150"><Icon size={16} /></span>
                  <div><p className="text-sm font-bold">{t}</p><p className="mt-1 text-xs leading-5 text-slate-300">{d}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Cta href="#join" className="!px-8 !py-4">{hero.button || 'Become an ambassador'}</Cta>
              <p className="text-sm text-slate-300">Already joined? <Link href="#join-login" className="border-b-2 border-primary font-semibold text-white">Log in</Link></p>
            </div>
            {hero.note && <p className="mt-6 max-w-xl text-xs leading-5 text-slate-400">{hero.note}</p>}
          </div>
          <div className="relative mx-auto w-full max-w-md pb-16 pt-8 lg:max-w-none">
            <div className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-[56%] rounded-full bg-primary" />
            <SafeImg src={pic(hero.image, s.affHeroImage)} alt={hero.caption || 'Smart lock'} className="relative mx-auto h-[300px] w-auto object-contain drop-shadow-2xl sm:h-[420px]" />
            {hero.caption && <span className="absolute right-0 top-0 text-[11px] text-slate-300">{hero.caption}</span>}
            <div className="absolute bottom-0 left-0 w-[250px] rounded-2xl bg-white p-4 text-slate-800 shadow-2xl sm:w-[260px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">For example, at 6%</p>
              <div className="mt-3 flex items-baseline justify-between text-sm"><span className="text-slate-500">৳10,000 order</span><b className="text-primary">৳600</b></div>
              <div className="my-2 border-t border-dashed border-slate-200" />
              <div className="flex items-baseline justify-between text-sm"><span className="text-slate-500">৳20,000 order</span><b className="text-lg text-primary">৳1,200</b></div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR CUSTOMERS */}
      <section className="bg-gradient-to-b from-primary/[.05] to-white py-16 sm:py-24">
        <div className={`${W} grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]`}>
          <div>
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">{amb.title}{amb.title && amb.title2 && <br />}<Pink>{amb.title2}</Pink></h2>
            <p className="mt-6 max-w-lg whitespace-pre-line leading-8">{amb.text}</p>
            {amb.bangla && <p className="mt-5 border-l-2 border-primary pl-4 text-slate-800">{amb.bangla}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Cta href="#join">{amb.button || 'Become an ambassador'}</Cta>
              {amb.button2 && <a href="#why" className="rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800">{amb.button2}</a>}
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,.25)] ring-1 ring-slate-100">
            <div className="grid grid-cols-2 divide-x divide-slate-100">
              <div className="bg-primary/[.05] p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-primary">RoyalGuardBD customers</p><p className="mt-3 text-6xl font-extrabold text-primary sm:text-7xl">6%</p><p className="mt-3 text-xs text-slate-500">Anyone who has bought from RoyalGuardBD</p></div>
              <div className="p-6"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Everyone else</p><p className="mt-3 text-6xl font-extrabold text-slate-900 sm:text-7xl">4%</p><p className="mt-3 text-xs text-slate-500">Friends of RoyalGuardBD who recommend us</p></div>
            </div>
            <p className="border-t border-slate-100 p-5 text-xs leading-5 text-slate-500">Of what your referred customer pays, <b className="text-slate-800">up to ৳1,00,000</b> per referred customer.</p>
          </div>
        </div>
      </section>

      {/* WHY */}
      <section id="why" className="scroll-mt-28 border-t border-slate-200 py-16 sm:py-20">
        <div className={W}>
          <div className="grid gap-8 md:grid-cols-2">
            <div>{why.eyebrow && <Eyebrow className="!text-[10px]">{why.eyebrow}</Eyebrow>}<h2 className="mt-3 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">{why.title} <Pink>{why.title2}</Pink></h2></div>
            <p className="whitespace-pre-line leading-7 text-slate-600">{why.text}</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-y-3 border-t-2 border-slate-900 pt-3 text-[11px] font-bold uppercase tracking-widest text-slate-600 sm:grid-cols-5">
            {ROWS.filter((r) => r.step).map((r) => <span key={r.n}><span className="mr-1 text-primary">{r.n}</span>{r.step}</span>)}
          </div>
          <div className="mt-10">
            {ROWS.map((r, i) => (
              <div key={r.n} className={`grid gap-6 py-10 md:grid-cols-[8rem_1fr] lg:grid-cols-[8rem_1fr_1fr] ${i ? 'border-t border-slate-200' : ''}`}>
                <p className="outline-num text-6xl font-extrabold leading-none sm:text-7xl">{r.n}</p>
                <div>
                  {r.eyebrow && <p className="text-xs font-bold uppercase tracking-[.14em] text-slate-700">{r.eyebrow}</p>}
                  <h3 className="mt-1 text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">{r.title}</h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{r.text}</p>
                  {r.href && r.linkText && <Link href={r.href} className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary">{r.linkText} <ArrowRight size={13} /></Link>}
                </div>
                <div className="space-y-3 md:col-span-2 md:col-start-2 lg:col-span-1 lg:col-start-3">
                  {r.image && (
                    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      <div className="flex h-56 items-center justify-center p-4"><SafeImg src={r.image} alt={r.caption || r.title} loading="lazy" className="max-h-full w-auto object-contain" /></div>
                      {r.caption && <figcaption className="border-t border-slate-200 px-4 py-2.5 text-[11px] text-slate-500">{r.caption}</figcaption>}
                    </figure>
                  )}
                  {r.checks.length > 0 && <ul className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600">
                    {r.checks.map((c) => <li key={c} className="flex gap-3"><Check size={14} className="mt-0.5 shrink-0 text-emerald-700" />{c}</li>)}
                  </ul>}
                </div>
              </div>
            ))}
            <div className="border-t border-slate-200" />
          </div>
        </div>
      </section>

      {/* PINK BAND */}
      <section className="bg-primary py-20 text-white sm:py-28">
        <div className={W}>
          <h2 className="max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">{band.title}</h2>
          {band.text && <p className="mt-8 max-w-xl whitespace-pre-line text-sm font-semibold leading-7">{band.text}</p>}
        </div>
      </section>

      {/* TWO RATES */}
      <section className="bg-[#f2f2f2] py-16 sm:py-24">
        <div className={W}>
          {rates.eyebrow && <Eyebrow className="!text-[10px]">{rates.eyebrow}</Eyebrow>}
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{rates.title} <Pink>{rates.title2}</Pink></h2>
          {rates.text && <p className="mt-4 max-w-md whitespace-pre-line text-sm leading-7 text-slate-600">{rates.text}</p>}
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-gradient-to-br from-[#131f3b] to-[#1b2a4d] p-7 text-white sm:p-8"><p className="tint text-[10px] font-bold uppercase tracking-widest">RoyalGuardBD customers</p><p className="tint mt-3 text-7xl font-extrabold">6%</p><p className="mt-4 text-lg font-bold">For anyone who has bought from RoyalGuardBD</p><p className="mt-1 text-sm text-slate-300">of the order value your referred customer pays.</p></div>
            <div className="rounded-3xl bg-white p-7 sm:p-8"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Friends of RoyalGuardBD</p><p className="mt-3 text-7xl font-extrabold text-slate-900">4%</p><p className="mt-4 text-lg font-bold text-slate-900">For everyone else who recommends us</p><p className="mt-1 text-sm text-slate-500">of the order value your referred customer pays. Enjoy a 6% referral reward after your first purchase.</p></div>
          </div>
          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.05fr_1fr]">
            <div className="overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_-25px_rgba(15,23,42,.3)]">
              <div className="flex items-baseline justify-between px-6 pt-6"><b className="text-sm text-slate-900">For example</b><span className="text-[11px] text-slate-500">Round amounts, for illustration</span></div>
              <div className="overflow-x-auto">
                <table className="mt-4 w-full min-w-[360px] text-sm">
                  <thead><tr className="text-[10px] font-semibold uppercase tracking-widest text-slate-500"><th className="px-6 py-3 text-left font-semibold">Your friend pays</th><th className="px-3 py-3 text-right font-bold text-primary">Customer, 6%</th><th className="px-6 py-3 text-right font-semibold">Friend, 4%</th></tr></thead>
                  <tbody>{RATES.map(([a, b, c]) => <tr key={a} className="border-t border-slate-100"><td className="px-6 py-3.5 font-bold text-slate-900">{a}</td><td className="px-3 py-3.5 text-right font-bold text-primary">{b}</td><td className="px-6 py-3.5 text-right font-bold text-slate-900">{c}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="bg-slate-50 px-6 py-4 text-xs text-slate-500">The reward for any one referred customer is capped at ৳1,00,000.</p>
            </div>
            <ul className="divide-y divide-slate-200 border-y border-slate-200 text-sm leading-6 text-slate-600">
              {[[Users, <><b className="text-slate-900">Up to ৳1,00,000 per referred customer,</b> and no limit on how many people you refer.</>], [CircleCheck, <><b className="text-slate-900">Earned when the order is complete:</b> fully paid, and delivered or installed.</>], [CreditCard, <><b className="text-slate-900">Paid within 7 working days</b> after that, to bKash, Nagad or a bank account.</>], [Info, 'A cancelled or refunded order earns nothing.']].map(([Icon, t], i) => (
                <li key={i} className="flex gap-3 py-4"><Icon size={16} className="mt-1 shrink-0 text-primary" /><span>{t}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* THREE WAYS */}
      <section className="py-16 sm:py-20">
        <div className={W}>
          {ways.eyebrow && <Eyebrow className="!text-[10px]">{ways.eyebrow}</Eyebrow>}
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{ways.title} <Pink>{ways.title2}</Pink></h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {ways.items.filter((x) => x.title || x.text).map((x, k) => [WAY_ICONS[k % 3], x.title, x.text]).map(([Icon, t, d], k) => (
              <div key={k}>
                <div className="h-px w-full bg-slate-200"><div className="h-0.5 w-10 -translate-y-px bg-primary" /></div>
                <span className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={17} /></span>
                <h3 className="mt-4 font-bold text-slate-900">{t}</h3>
                <p className="mt-2 whitespace-pre-line text-xs leading-6 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
          {ways.note && <p className="mt-8 flex items-center gap-3 rounded-xl border border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900"><ShieldCheck size={16} className="shrink-0 text-primary" />{ways.note}</p>}
        </div>
      </section>

      {/* FAIR + PROFESSIONALS */}
      <section className="bg-[#f2f2f2] py-14 sm:py-20">
        <div className={`${W} grid gap-5 md:grid-cols-2`}>
          <div className="rounded-3xl bg-white p-7 sm:p-8">
            {fair.eyebrow && <p className="text-xs font-bold uppercase tracking-[.14em] text-slate-600">{fair.eyebrow}</p>}
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">{fair.title}</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">{fair.text}</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">While we check, your dashboard shows <span className="mx-1 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Being confirmed with the customer</span>.</p>
          </div>
          <div className="rounded-3xl bg-[#2f3030] p-7 text-white sm:p-8">
            {pros.eyebrow && <p className="tint text-xs font-bold uppercase tracking-[.14em]">{pros.eyebrow}</p>}
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">{pros.title}</h2>
            {pros.text.split(/\n\s*\n/).filter((x) => x.trim()).map((t, k) => <p key={k} className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-300">{t.trim()}</p>)}
            <ul className="mt-5 space-y-3 text-sm">
              {lines(pros.checks).map((t) => <li key={t} className="flex gap-3"><Check size={14} className="tint mt-1 shrink-0" />{t}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* FRIEND BENEFIT */}
      <section className="bg-primary/[.09] py-14 sm:py-20">
        <div className={`${W} grid items-center gap-10 lg:grid-cols-2`}>
          <div>
            {friend.eyebrow && <Eyebrow className="!text-[10px]">{friend.eyebrow}</Eyebrow>}
            <h2 className="mt-3 max-w-md text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">{friend.title}</h2>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-6xl font-extrabold text-primary sm:text-7xl">৳500</span><span className="text-2xl font-bold text-slate-900">off</span></p>
            {friend.text && <p className="mt-4 max-w-md whitespace-pre-line text-sm leading-7 text-slate-600">{friend.text}</p>}
          </div>
          <div className="flex overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_-25px_rgba(15,23,42,.3)]">
            <div className="hidden w-32 shrink-0 items-center justify-center border-r border-dashed border-slate-200 p-4 sm:flex"><SafeImg src={pic(friend.image, s.affSwitchDarkImage)} alt="RoyalGuardBD smart switch" loading="lazy" className="max-h-24 w-auto object-contain" /></div>
            <div className="min-w-0 flex-1 p-6 text-sm">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">For example: a first order</p>
              <div className="mt-4 flex justify-between"><span className="text-slate-600">Order value</span><b className="text-slate-900">৳20,000</b></div>
              <div className="mt-2 flex justify-between"><span className="text-slate-600">Recommended by you</span><b className="text-primary">−৳500</b></div>
              <div className="my-3 border-t border-slate-200" />
              <div className="flex justify-between"><b className="text-slate-900">Your friend pays</b><b className="text-slate-900">৳19,500</b></div>
              <p className="mt-3 text-[11px] text-slate-500">Your reward is worked out on what your friend pays.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20">
        <div className={`${W} grid gap-10 lg:grid-cols-[1fr_1.9fr]`}>
          <div>
            {faq.eyebrow && <p className="text-[11px] font-bold uppercase tracking-[.18em] text-slate-600">{faq.eyebrow}</p>}
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{faq.title}</h2>
            {faq.text && <p className="mt-4 max-w-xs whitespace-pre-line text-sm leading-6 text-slate-600">{faq.text}</p>}
            <Link href="/terms" className="mt-4 inline-block border-b-2 border-primary text-sm font-bold text-primary">Read the programme terms</Link>
            <div className="mt-6 rounded-2xl border border-slate-200 p-5"><p className="text-xs text-slate-600">Still unsure? Call us</p><a href={`tel:${String(call).replace(/[^0-9+]/g, '')}`} className="mt-1 block text-lg font-extrabold text-slate-900">{call}</a></div>
          </div>
          <div className="border-t border-slate-200">
            {FAQ.map(([q, a], i) => (
              <details key={i} name="aff-faq" open={i === 0} className="group border-b border-slate-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-bold text-slate-900 [&::-webkit-details-marker]:hidden">{q}<Plus size={16} className="shrink-0 text-primary group-open:hidden" /><X size={16} className="hidden shrink-0 text-primary group-open:block" /></summary>
                <p className="max-w-lg whitespace-pre-line pb-5 text-sm leading-7 text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* JOIN */}
      <section id="join" className="relative scroll-mt-28 bg-gradient-to-b from-[#f2f2f2] to-primary/[.06] py-16 sm:py-24">
        <span id="join-login" className="absolute top-0 block scroll-mt-28" />
        <AffiliateForm wrap={W} intro={(
          <div>
            {join.eyebrow && <Eyebrow className="!text-[10px]">{join.eyebrow}</Eyebrow>}
            <h2 className="mt-3 max-w-md text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">{join.title} <Pink>{join.title2}</Pink></h2>
            <ol className="mt-8 max-w-sm space-y-5 text-sm leading-6 text-slate-600">
              {[[<><b className="text-slate-900">Fill in the short form.</b> Name, email, mobile, a password and where you are.</>], [<><b className="text-slate-900">Your affiliate code is generated automatically</b>, with a share link, in your dashboard.</>], [<><b className="text-slate-900">Start referring.</b> Next time, log in with your mobile number and password.</>]].map(([t], i) => (
                <li key={i} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary text-xs font-bold text-primary">{i + 1}</span><span>{t}</span></li>
              ))}
            </ol>
          </div>
        )} />
      </section>
    </div>
  );
}
