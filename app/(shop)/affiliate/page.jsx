import Link from 'next/link';
import { Percent, Gift, BarChart3, ArrowRight, Check, Users, Link2, ShieldCheck, CircleCheck, CreditCard, Info, Plus, X } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { pageMeta } from '@/lib/seo';
import SafeImg from '@/components/SafeImg';
import AffiliateForm from '@/components/AffiliateForm';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, { title: 'Affiliate Programme', description: 'Recommend RoyalGuardBD to friends and family and earn up to 6% of what they pay, up to ৳1,00,000 per referred customer.', path: '/affiliate' });
}

const W = 'mx-auto max-w-5xl px-4';
const Eyebrow = ({ children, className = '' }) => <p className={`text-[11px] font-bold uppercase tracking-[.18em] text-primary ${className}`}>{children}</p>;
const Pink = ({ children }) => <span className="text-primary">{children}</span>;
const Cta = ({ href, children, className = '' }) => <Link href={href} className={`btn-solid rounded-full px-7 py-3.5 text-sm font-bold shadow-lg shadow-primary/30 ${className}`}>{children} <ArrowRight size={15} /></Link>;

const PRODUCT_ROWS = [
  { n: '01', eyebrow: 'The products we choose', title: 'We choose what we sell, carefully.', text: 'Our security engineers vet every model before it earns a place in our range, and if a version does not meet the bar, we do not sell it at any price. Where cheaper look-alike versions exist, we pick the one that meets our standards, even when it costs more to source.', link: ['How we choose our products', '/transparency'], image: 'lock', caption: 'RoyalGuardBD Z2 Pro smart lock', checks: ['Global brands reach us only through authorized distributors; for RoyalGuardBD-branded devices we work with the manufacturer at component level.', 'Every unit is tested by our own team in Bangladesh before delivery.'] },
  { n: '02', eyebrow: 'Experience', title: 'Automating homes in Bangladesh since 2020.', text: 'We are an automation company, not a marketplace reselling boxes: our own engineers, our own service bench and a brand outlet you can walk into. Years of completed installations are public on our Facebook and YouTube channels, so you can judge our work before you buy.', link: ['About RoyalGuardBD', '/about'], checks: ['Homes, offices, hotels and developer projects, under one brand and one accountable team.', 'Every flagship lock is mounted and working at our brand outlet. Bring your questions.'] },
  { n: '03', eyebrow: 'Expert advice before you buy', title: 'We listen first, then suggest what fits.', text: 'Tell us about your home or office and we suggest what fits your routine and your budget. Our engineers check your doors, wiring and Wi-Fi, then give you a room-by-room plan with clear pricing before you commit to anything.', link: ['Book a free consultation', '/book-meeting'], checks: ['The consultation is free, with no strings attached.', "We explain which features need the internet, which keep working offline, and what the maker's app may collect."] },
  { n: '04', eyebrow: 'A careful purchase and installation', title: 'Installed by our own people, set up in your name.', text: "Every installation is done by RoyalGuardBD's own salaried technicians, people we recruit, train and employ, never commission-based or outsourced installers. Accounts are set up on your phone with your own credentials, and we keep no access to your locks or cameras after handover.", link: ['What a RoyalGuardBD installation looks like', '/experience-royalguardbd'], image: 'switch', caption: 'RoyalGuardBD smart switch, 4-gang', checks: ['No third-party technicians, no guesswork, no mess left behind.'] },
  { n: '05', eyebrow: 'After-sales, for years', title: 'Warranty periods end. Our support does not.', text: "We keep taking calls and providing service for products we sold years ago. Serial numbers go into our records, so your device's service history follows it for as long as you own it.", link: ['See our after-sales coverage', '/support'], checks: ['Spare parts on our own shelf, and service at your home by our own engineers, on our fully covered products.', 'Warranty terms are shown on each product page before you buy, in plain words.'] },
];
const STEPS = ['Choose', 'Experience', 'Advise', 'Install', 'Care'];
const RATES = [['৳10,000', '৳600', '৳400'], ['৳20,000', '৳1,200', '৳800'], ['৳50,000', '৳3,000', '৳2,000'], ['৳1,00,000', '৳6,000', '৳4,000']];

export default async function AffiliatePage() {
  const s = await getSettings();
  const call = s.phone2 || s.phone;
  const img = { hero: s.affHeroImage, lock: s.affLockImage, switch: s.affSwitchImage, dark: s.affSwitchDarkImage };
  const FAQ = [
    ['Do I need a link or a code?', 'No. You can simply recommend us, then tell us who you referred, before they buy or within 24 hours of their purchase, from your dashboard or by calling us. A link or a code is the surest way to have the referral recorded in your name.'],
    ['Why 6% for customers and 4% for everyone else?', 'People who already live with our products know them best, so their word carries the most weight. We reward that with the higher rate. Everyone else who recommends us earns 4%, and enjoys a 6% referral reward after their first purchase.'],
    ['When and how am I paid?', 'A reward is earned when the referred order is complete: fully paid, and delivered or installed. We then pay within 7 working days, to bKash, Nagad or a bank account. Payout details are asked later, when your first reward is due.'],
    ['What if my friend was already in contact with RoyalGuardBD?', 'If they were already in contact with us, or if more than one person says they referred the same customer, we ask the customer directly who referred them. Their answer decides.'],
    ['I am a designer, developer or hotel owner. How do my projects count?', "Register once, then tell us about each project once so we can verify it. Share the client's name, project name, or hotel or resort name. Whenever RoyalGuardBD products are installed in your verified projects, you automatically qualify for the referral reward."],
    ['I forgot my password. What do I do?', `Call us on ${call}${s.email ? ` or write to ${s.email}` : ''} with your registered mobile number and we will help you get back in.`],
  ];

  return (
    <div className="bg-white text-slate-700">
      {/* HERO */}
      <section className="relative overflow-hidden border-b-4 border-primary bg-[#131f3b] text-white">
        <div className="pointer-events-none absolute -right-40 top-1/2 hidden h-[640px] w-[640px] -translate-y-1/2 rounded-full border border-white/10 lg:block" />
        <div className="pointer-events-none absolute -right-14 top-1/2 hidden h-[470px] w-[470px] -translate-y-1/2 rounded-full border border-white/10 lg:block" />
        <div className={`${W} relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr]`}>
          <div>
            <Eyebrow className="!text-primary/90 brightness-150">RoyalGuardBD affiliate programme</Eyebrow>
            <p className="mt-4 text-2xl font-semibold text-slate-300">Earn up to</p>
            <p className="-ml-1 text-[3.6rem] font-black leading-none tracking-tight sm:text-[6rem] lg:text-[7rem]"><span className="tint">৳</span>1,00,000</p>
            <h1 className="mt-3 text-xl font-bold sm:text-2xl">for every customer you refer to RoyalGuardBD.</h1>
            <p className="mt-6 border-l-2 border-primary pl-4 text-base">পরিচিতজনকে স্মার্টলাইফের কথা বলুন, তাঁদের প্রতিটি অর্ডারে পান ৬% পর্যন্ত।</p>
            <div className="my-7 border-t border-white/10" />
            <div className="grid gap-5 sm:grid-cols-3">
              {[[Percent, '6% of what they pay', 'For RoyalGuardBD customers. Paid to bKash, Nagad or your bank within 7 working days.'], [Gift, '৳500 off for your friend', 'On their first order of ৳10,000 or more.'], [BarChart3, 'Every step in view', 'Your dashboard shows each referral and its reward.']].map(([Icon, t, d]) => (
                <div key={t} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary brightness-150"><Icon size={16} /></span>
                  <div><p className="text-sm font-bold">{t}</p><p className="mt-1 text-xs leading-5 text-slate-300">{d}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Cta href="#join" className="!px-8 !py-4">Become an ambassador</Cta>
              <p className="text-sm text-slate-300">Already joined? <Link href="#join-login" className="border-b-2 border-primary font-semibold text-white">Log in</Link></p>
            </div>
            <p className="mt-6 max-w-xl text-xs leading-5 text-slate-400">6% is the rate for RoyalGuardBD customers; everyone else earns 4%. Up to ৳1,00,000 per referred customer. The full rule is written out below, with examples.</p>
          </div>
          <div className="relative mx-auto w-full max-w-md pb-16 pt-8 lg:max-w-none">
            <div className="absolute left-1/2 top-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-[56%] rounded-full bg-primary" />
            <SafeImg src={img.hero} alt="Ovalin Edge smart lock" className="relative mx-auto h-[300px] w-auto object-contain drop-shadow-2xl sm:h-[420px]" />
            <span className="absolute right-0 top-0 text-[11px] text-slate-300">Ovalin Edge smart lock</span>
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
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">Our customers.<br /><Pink>Our brand ambassadors.</Pink></h2>
            <p className="mt-6 max-w-lg leading-8">RoyalGuardBD grows through your recommendations. Most of our customers discover RoyalGuardBD through the positive experiences shared by friends and family. We dedicate part of our marketing budget to thanking you for that trust and support.</p>
            <p className="mt-5 border-l-2 border-primary pl-4 text-slate-800">আপনার ভরসায় বাড়ছে আমাদের পরিচিতি। সেই ভরসার মূল্য দিই আমরা।</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Cta href="#join">Become an ambassador</Cta>
              <a href="#why" className="rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800">Why customers recommend us</a>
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
            <div><Eyebrow className="!text-[10px]">Why customers recommend us</Eyebrow><h2 className="mt-3 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">Attention can be bought. <Pink>A recommendation has to be earned.</Pink></h2></div>
            <p className="leading-7 text-slate-600">Our engineers and R&amp;D team, together with our sourcing department, work to make sure you get the best smart home products. Our installation and after-sales teams then look after you for years after the purchase. A recommendation is earned one home at a time, through five things we refuse to rush. If you are thinking of buying from us, this is what you can expect.</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-y-3 border-t-2 border-slate-900 pt-3 text-[11px] font-bold uppercase tracking-widest text-slate-600 sm:grid-cols-5">
            {STEPS.map((t, i) => <span key={t}><span className="mr-1 text-primary">0{i + 1}</span>{t}</span>)}
          </div>
          <div className="mt-10">
            {PRODUCT_ROWS.map((r, i) => (
              <div key={r.n} className={`grid gap-6 py-10 md:grid-cols-[8rem_1fr] lg:grid-cols-[8rem_1fr_1fr] ${i ? 'border-t border-slate-200' : ''}`}>
                <p className="outline-num text-6xl font-extrabold leading-none sm:text-7xl">{r.n}</p>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.14em] text-slate-700">{r.eyebrow}</p>
                  <h3 className="mt-1 text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">{r.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{r.text}</p>
                  <Link href={r.link[1]} className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary">{r.link[0]} <ArrowRight size={13} /></Link>
                </div>
                <div className="space-y-3 md:col-span-2 md:col-start-2 lg:col-span-1 lg:col-start-3">
                  {r.image && (
                    <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      <div className="flex h-56 items-center justify-center p-4"><SafeImg src={img[r.image]} alt={r.caption} loading="lazy" className="max-h-full w-auto object-contain" /></div>
                      <figcaption className="border-t border-slate-200 px-4 py-2.5 text-[11px] text-slate-500">{r.caption}</figcaption>
                    </figure>
                  )}
                  <ul className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600">
                    {r.checks.map((c) => <li key={c} className="flex gap-3"><Check size={14} className="mt-0.5 shrink-0 text-emerald-700" />{c}</li>)}
                  </ul>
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
          <h2 className="max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">We believe every taka spent on marketing is best spent on our own customers.</h2>
          <p className="mt-8 max-w-xl text-sm font-semibold leading-7">So we share that money with the people whose recommendations bring others to us. If you have ever told someone about RoyalGuardBD, part of our marketing budget is now yours.</p>
        </div>
      </section>

      {/* TWO RATES */}
      <section className="bg-[#f2f2f2] py-16 sm:py-24">
        <div className={W}>
          <Eyebrow className="!text-[10px]">Giving back</Eyebrow>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Two rates. <Pink>Our customers earn more.</Pink></h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">Anyone can recommend RoyalGuardBD and be rewarded for it. People who already live with our products earn the higher rate, because their word carries the most weight.</p>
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
          <Eyebrow className="!text-[10px]">Three ways to refer</Eyebrow>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Choose whichever is <Pink>easiest.</Pink></h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {[[Users, 'Just recommend us', 'Tell your friend about RoyalGuardBD in your own words. You do not need a link or a code. Then let us know who you referred, before they buy or within 24 hours of their purchase, from your dashboard or by calling us.'], [Link2, 'Share your link', 'Your friend fills in a short form and the referral is recorded in your name straight away.'], [Percent, 'Give your code', 'Your friend mentions your code when they contact us or place their order.']].map(([Icon, t, d]) => (
              <div key={t}>
                <div className="h-px w-full bg-slate-200"><div className="h-0.5 w-10 -translate-y-px bg-primary" /></div>
                <span className="mt-6 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={17} /></span>
                <h3 className="mt-4 font-bold text-slate-900">{t}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 flex items-center gap-3 rounded-xl border border-slate-200 px-5 py-4 text-sm font-semibold text-slate-900"><ShieldCheck size={16} className="shrink-0 text-primary" />Want to be certain a referral is recorded in your name? Use your link or your code.</p>
        </div>
      </section>

      {/* FAIR + PROFESSIONALS */}
      <section className="bg-[#f2f2f2] py-14 sm:py-20">
        <div className={`${W} grid gap-5 md:grid-cols-2`}>
          <div className="rounded-3xl bg-white p-7 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[.14em] text-slate-600">Fair to everyone</p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">How we decide whose referral it is</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">If your friend was not in contact with RoyalGuardBD before, the referral is yours. If they were already in contact with us, or if more than one person says they referred the same customer, we ask the customer directly who referred them. Their answer decides.</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">While we check, your dashboard shows <span className="mx-1 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">Being confirmed with the customer</span>.</p>
          </div>
          <div className="rounded-3xl bg-[#2f3030] p-7 text-white sm:p-8">
            <p className="tint text-xs font-bold uppercase tracking-[.14em]">For real-estate, interior and construction professionals and hotel &amp; resort owners</p>
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">Register once. Your projects count automatically.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">You’ve experienced the quality of RoyalGuardBD products firsthand. Sharing that experience with clients, fellow professionals or other property owners can now earn you referral rewards.</p>
            <p className="mt-4 text-sm leading-7 text-slate-300">Whether you design, build or manage client properties or own a hotel or resort, register once to get started. Whenever RoyalGuardBD products are installed in your verified projects—including your own hotel or resort—you automatically qualify for the referral reward.</p>
            <ul className="mt-5 space-y-3 text-sm">
              {['No code or separate claim for each order.', 'Tell us about each project once so we can verify it. Share the client’s name, project name, or hotel or resort name.'].map((t) => <li key={t} className="flex gap-3"><Check size={14} className="tint mt-1 shrink-0" />{t}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* FRIEND BENEFIT */}
      <section className="bg-primary/[.09] py-14 sm:py-20">
        <div className={`${W} grid items-center gap-10 lg:grid-cols-2`}>
          <div>
            <Eyebrow className="!text-[10px]">Your friend benefits too</Eyebrow>
            <h2 className="mt-3 max-w-md text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">A better start for the people you recommend.</h2>
            <p className="mt-6 flex items-baseline gap-2"><span className="text-6xl font-extrabold text-primary sm:text-7xl">৳500</span><span className="text-2xl font-bold text-slate-900">off</span></p>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">Your friend gets ৳500 off their first RoyalGuardBD order of ৳10,000 or more, with the same advice, installation and after-sales care as every RoyalGuardBD customer.</p>
          </div>
          <div className="flex overflow-hidden rounded-3xl bg-white shadow-[0_20px_60px_-25px_rgba(15,23,42,.3)]">
            <div className="hidden w-32 shrink-0 items-center justify-center border-r border-dashed border-slate-200 p-4 sm:flex"><SafeImg src={img.dark} alt="RoyalGuardBD smart switch" loading="lazy" className="max-h-24 w-auto object-contain" /></div>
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
            <p className="text-[11px] font-bold uppercase tracking-[.18em] text-slate-600">Questions</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Straight answers.</h2>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-600">The full programme terms are one page long and written in plain words.</p>
            <Link href="/terms" className="mt-4 inline-block border-b-2 border-primary text-sm font-bold text-primary">Read the programme terms</Link>
            <div className="mt-6 rounded-2xl border border-slate-200 p-5"><p className="text-xs text-slate-600">Still unsure? Call us</p><a href={`tel:${String(call).replace(/[^0-9+]/g, '')}`} className="mt-1 block text-lg font-extrabold text-slate-900">{call}</a></div>
          </div>
          <div className="border-t border-slate-200">
            {FAQ.map(([q, a], i) => (
              <details key={q} name="aff-faq" open={i === 0} className="group border-b border-slate-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-bold text-slate-900 [&::-webkit-details-marker]:hidden">{q}<Plus size={16} className="shrink-0 text-primary group-open:hidden" /><X size={16} className="hidden shrink-0 text-primary group-open:block" /></summary>
                <p className="max-w-lg pb-5 text-sm leading-7 text-slate-600">{a}</p>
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
            <Eyebrow className="!text-[10px]">Join the programme</Eyebrow>
            <h2 className="mt-3 max-w-md text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">Two minutes to sign up. <Pink>Your code is created for you.</Pink></h2>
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
