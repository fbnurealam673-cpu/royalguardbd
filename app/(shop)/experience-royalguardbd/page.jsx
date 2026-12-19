import Link from 'next/link';
import { Radio, Home, Building2, Wrench, Lock, Lightbulb, BedDouble, ShieldCheck, ArrowRight, Check } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { pageMeta, siteBase, breadcrumbLd } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import { CorporateForm, ConsultationForm } from '@/components/ExperienceForms';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, {
    title: 'Experience RoyalGuardBD',
    description: 'A smart home is how your home behaves when you arrive, sleep, cook and leave. RoyalGuardBD designs it around your routine, installs it with our own engineers and supports it for life.',
    path: '/experience-royalguardbd',
  });
}

const W = 'mx-auto max-w-7xl px-4';

const STATS = [
  [Home, '6,500+ homes automated'],
  [Building2, '250+ corporate clients'],
  [Radio, '100+ product variations'],
  [Wrench, 'Installed by our own engineers'],
];

const STEPS = [
  ['Free consultation', 'Tell us about your home or office over a call. We listen first, then suggest what actually fits your routine and your budget.'],
  ['Site visit & design', 'Our engineers check your doors, wiring and Wi-Fi, then design a room-by-room plan with clear pricing — before you commit to anything.'],
  ['Professional installation', "RoyalGuardBD's own installation team fits and configures every device. No third-party technicians, no guesswork, no mess left behind."],
  ['Lifetime support hotline', 'Whenever something needs attention, our hotline and service bench are a phone call away — long after the sale.'],
];

// Category links: change the slugs here if your category URLs are different.
const ROOMS = [
  {
    icon: Lock, title: 'Entrance',
    text: 'Your door recognises you. A smart lock opens with your face, fingerprint, card or PIN — our flagship models use 3D face recognition — while a video doorbell shows you who is outside before you answer. No more spare keys under the mat.',
    links: [['Smart door locks', '/category/smart-door-locks'], ['Doorbells & security', '/category/cameras-cctv']],
  },
  {
    icon: Lightbulb, title: 'Living room',
    text: 'One touch shifts the room from bright family evening to soft movie mode. Smart switches replace your existing ones — same wall, smarter behaviour — and a cleaning robot quietly keeps the floor ready for guests.',
    links: [['Smart switches', '/category/switches-plugs'], ['Smart lights', '/category/smart-lighting'], ['Cleaning robots', '/category/cleaning-robots']],
  },
  {
    icon: BedDouble, title: 'Bedroom',
    text: 'One-touch night mode: the lights fade, everything you chose switches off, and the room is ready for sleep — without leaving the bed. Morning is one touch too.',
    links: [['Smart switches', '/category/switches-plugs'], ['Smart lights', '/category/smart-lighting']],
  },
  {
    icon: ShieldCheck, title: 'Kitchen & safety',
    text: 'Gas and smoke detectors alert your phone the moment something is wrong — whether you are in the next room or in another district. Small devices, serious peace of mind for any Bangladeshi kitchen.',
    links: [['Security devices', '/category/cameras-cctv']],
  },
  {
    icon: Building2, title: 'Office & corporate',
    text: 'Access control for offices, hotel locks for hospitality, and automation that scales from a single meeting room to a whole floor. We have delivered for 250+ corporate clients across Bangladesh, with our own engineers handling deployment end to end.',
    links: [['Access control & hotel locks', '/category/hotel-door-locks'], ['Security devices', '/category/cameras-cctv']],
  },
];

const PERKS = ['Designed around your routine, not a catalogue', 'Works with your existing wiring', 'Clear pricing before any commitment'];

const SectionHead = ({ title, text }) => (
  <div className="mb-8">
    <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">{title}</h2>
    <p className="mt-2 text-sm text-slate-500">{text}</p>
  </div>
);

export default async function ExperiencePage() {
  const s = await getSettings();
  const base = siteBase(s);
  return (
    <div className="-mb-10 bg-[#f4f5f7] text-slate-700">
      <JsonLd data={breadcrumbLd(base, [['Home', '/'], ['Experience RoyalGuardBD', '/experience-royalguardbd']])} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#141d38] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_10%,rgba(140,40,120,.35),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgba(30,50,110,.5),transparent_60%)]" />
        <div className={`${W} relative py-16 text-center sm:py-24`}>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary brightness-125">
            <Radio size={13} /> Experience RoyalGuardBD
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[56px]">
            Automation you can <span className="text-primary">live with</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300">
            A smart home is not a box of gadgets — it is how your home behaves when you arrive, sleep, cook and leave. RoyalGuardBD designs that behaviour around your routine, installs it with our own engineers, and stays on the line for life.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#consultation" className="rounded-full bg-primary px-8 py-4 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-pdark">Book a Free Consultation</a>
            <Link href="/category/smart-door-locks" className="rounded-full bg-white px-8 py-4 text-sm font-bold text-slate-900 transition hover:bg-slate-100">Start with a Smart Lock</Link>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-2.5">
            {STATS.map(([Icon, t]) => (
              <li key={t} className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[.04] px-4 py-2 text-xs font-semibold text-white">
                <Icon size={13} className="text-slate-300" />{t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className={`${W} pt-16 sm:pt-20`}>
        <SectionHead title="How it works" text="From the first call to lifetime support — one accountable team." />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-xl border border-slate-200 bg-white p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-5 text-[15px] font-bold text-slate-900">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ROOM BY ROOM */}
      <section className={`${W} py-16 sm:py-20`}>
        <SectionHead title="Your home, room by room" text="One brand, one app, one team — here is what a RoyalGuardBD day feels like." />
        <div className="grid gap-4 md:grid-cols-2">
          {ROOMS.map(({ icon: Icon, title, text, links }) => (
            <article key={title} className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
              <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-5">
                {links.map(([l, h]) => <Link key={l} href={h} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">{l} <ArrowRight size={13} /></Link>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CORPORATE */}
      <section className="bg-[#141d38] text-white">
        <div className={`${W} grid items-center gap-10 py-14 md:grid-cols-[1.4fr_1fr] md:py-16`}>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Trusted by 250+ corporate clients</h2>
            <p className="mt-4 max-w-xl leading-8 text-slate-300">From office access control to full-floor automation, RoyalGuardBD scopes, installs and maintains corporate deployments with its own engineering team. Tell us what you are planning — we will come back with a clear proposal.</p>
            <p className="mt-5 text-sm text-slate-300">Prefer to write first? <Link href="/contact" className="font-bold text-white underline underline-offset-2">Contact us</Link> with the details.</p>
          </div>
          <CorporateForm />
        </div>
      </section>

      {/* CONSULTATION */}
      <section id="consultation" className={`${W} scroll-mt-32 py-14 sm:py-16`}>
        <div className="grid gap-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 md:grid-cols-[1.15fr_1fr]">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Start with a free consultation</h2>
            <p className="mt-4 max-w-lg leading-7 text-slate-600">Tell us about your home or office — a RoyalGuardBD expert will call you back with a room-by-room plan and an honest quote. Free, no strings attached.</p>
            <ul className="mt-6 space-y-3">
              {PERKS.map((p) => <li key={p} className="flex items-center gap-3 text-sm font-medium text-slate-800"><Check size={15} className="shrink-0 text-emerald-500" />{p}</li>)}
            </ul>
          </div>
          <ConsultationForm />
        </div>
      </section>
    </div>
  );
}
