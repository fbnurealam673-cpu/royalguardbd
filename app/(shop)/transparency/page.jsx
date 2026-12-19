import Link from 'next/link';
import { Building, CalendarDays, MapPin, Headphones, Phone, Check, Facebook, Youtube } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { pageMeta, siteBase, breadcrumbLd } from '@/lib/seo';
import { waLink } from '@/lib/utils';
import JsonLd from '@/components/JsonLd';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, {
    title: 'Transparency',
    description: 'Who RoyalGuardBD is, how we choose what we sell, what our price, warranty and security promises include — and where we fall short. In plain words.',
    path: '/transparency',
  });
}

const W = 'mx-auto max-w-4xl px-4';
const tel = (p) => 'tel:' + String(p).replace(/[^0-9+]/g, '');

const WhatsAppIcon = ({ size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.1-3.4-8.3Zm-8.5 18.2c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.2C2.1 6.5 6.5 2.1 12 2.1c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8Z" /></svg>
);

const H2 = ({ children }) => <h2 className="text-2xl font-bold tracking-tight text-slate-900">{children}</h2>;
const P = ({ children }) => <p className="mt-3 max-w-3xl text-[15px] leading-7 text-slate-600">{children}</p>;
const Section = ({ children }) => <section className="pt-14 first:pt-10">{children}</section>;

const Checks = ({ items }) => (
  <ul className="mt-4 space-y-2.5">
    {items.map((t, i) => (
      <li key={i} className="flex gap-3.5 rounded-xl border border-slate-200 bg-white px-5 py-4 text-[15px] leading-6 text-slate-700">
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Check size={12} strokeWidth={2.5} /></span>
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

const SHORT = [
  ['Outside the big cities, we are slower.', 'We provide at-home service in every district of Bangladesh — but not at the same speed everywhere. In and around Dhaka, Chattogram and Cox’s Bazar, after-sales visits happen fast. Beyond those areas, a visit can take between 3 to 10 business days. We are steadily adding after-sales base stations and each one moves more districts to fast service.'],
  ['We are not the cheapest and we are not going to be.', 'The pricing section above explains where the money goes. If price is your main constraint, we are probably the wrong shop.'],
  ['We carry fewer models.', 'Before any lock enters our catalogue it passes our engineers’ quality checks and security vetting — and before we sell a single unit, our technicians train on it and we stock its spare parts for the years ahead. That pipeline takes time and money, so we cannot pick up everything the market offers. If you are looking for the widest possible choice, a marketplace will serve you better. If you want every model in the shop to be one we can install, service and stand behind, this is the trade we made.'],
  ['A model we pulled: the RoyalGuardBD F1 Pro.', 'We sold the F1 Pro until August 2025. Mid-production, the manufacturer moved to an updated chip — better overall performance, but the face-recognition module began struggling to detect bearded faces and there was no way to revert to the earlier chip. Sixty-seven units were affected. We replaced them under warranty, stopped selling the model and will not carry it again. Units built with the original chip never had the problem and when our stock of replacement parts ran out, we upgraded affected customers to a better model or compensated them.'],
  ['Installation books out — sometimes suddenly.', 'Every installation is done by our own employees — a team of 10+ expert technicians, never freelancers. That is a quality choice with a cost: when a large corporate project lands, it can absorb the team overnight and installation slots for particular models may disappear for days. We have no rented hands to throw at the problem and we would not want any. So a practical tip: if you see a slot you like today, book it. A slot that looks open now is not guaranteed to still be there tomorrow.'],
  ['We damaged a customer’s door.', 'During one installation, our technician damaged the panel of an expensive door while fitting the lock. It was our fault — the door should have been assessed properly before any tool touched it. We covered the door’s full replacement and redid the installation on the new one. Since then, every installation starts with a door assessment — material, thickness and condition. Door-modification work goes only to our best-rated (★ 5.0) senior technicians and every technician completes mandatory door-safety training before their first solo installation.'],
];

const QUESTIONS = [
  'Who installs it and who do I call in two years?',
  'Is this the version your engineers verified?',
  'What exactly does the warranty cover — in writing?',
  'Where does service happen for this product?',
  'Can I see it working before I pay?',
];

export default async function TransparencyPage() {
  const s = await getSettings();
  const base = siteBase(s);
  const hotline = s.phone || '01825-777111';
  const hotline2 = s.phone2 || '09666-770809';
  const outlet = 'Shop-120, Plaza A.R Shopping Mall, House 2, Road 14, Dhanmondi, Dhaka-1209';
  const wa = waLink(s.whatsapp) || waLink(hotline);

  const FACTS = [
    [Building, 'Legal name', 'RoyalGuardBD'],
    [CalendarDays, 'Automating homes since', '2020'],
    [MapPin, 'Brand outlet', outlet],
    [Headphones, 'Team', '30+ members — security engineers, QA experts and expert technicians, employed by us'],
  ];

  return (
    <div className="-mb-10 bg-[#f3f3f3] pb-20 text-slate-700">
      <JsonLd data={breadcrumbLd(base, [['Home', '/'], ['Transparency', '/transparency']])} />

      {/* HERO */}
      <section className="bg-[#2d2e2e] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Transparency</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-7 text-slate-300">
            Smart devices guard doors, watch rooms and hold family routines. Buying one should not depend on a stranger’s verbal promise. Here is who we are, how we choose what we sell and what standing behind it means — in plain words. If anything is unclear, call us and ask.
          </p>
        </div>
      </section>

      <div className={W}>
        {/* COMPANY */}
        <Section>
          <H2>The company, on paper</H2>
          <P>Everything below can be verified before you spend a taka.</P>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {FACTS.map(([Icon, label, value]) => (
              <div key={label} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-slate-800"><Icon size={17} /></span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[.14em] text-slate-400">{label}</p>
                  <p className="mt-1.5 text-[15px] leading-6 text-slate-800">{value}</p>
                </div>
              </div>
            ))}
            <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-slate-800"><Phone size={17} /></span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.14em] text-slate-400">Hotline</p>
                <p className="mt-1.5 text-[15px] font-medium text-primary"><a href={tel(hotline)} className="hover:underline">{hotline}</a> · <a href={tel(hotline2)} className="hover:underline">{hotline2}</a></p>
              </div>
            </div>
          </div>
        </Section>

        {/* WHY */}
        <Section>
          <H2>Why what you cannot see matters to us</H2>
          <P>Many smart devices are available in multiple versions that look nearly identical but differ significantly in their internal components, materials and quality standards. These differences are often impossible to identify from the product, packaging or model number alone.</P>
          <P>We could source lower-specification versions at a lower cost, allowing us to offer more price-competitive products or earn a wider margin. We choose not to compromise on the components that affect reliability, sensor accuracy, battery safety and security.</P>
          <P>Instead, we select the versions that meet our standards, even when they cost more to source. Because when a device protects your home, family or business, what you cannot see may matter most.</P>
          <P>What we do about it:</P>
          <Checks items={[
            'Our security engineers vet every model before it earns a place in our catalog. If a version does not meet the bar, we do not sell it — at any price.',
            'Global brands such as Philips and Google reach us only through authorized distributors, so the unit you receive is the authentic one.',
            'RoyalGuardBD-branded devices go further: we work directly with the manufacturer at the component level and specify what goes inside.',
            'Every unit is tested by our own team in Bangladesh before delivery, so faulty pieces are caught on our bench — not on your door.',
            'Serial numbers go into our records, so the service history follows your device for years.',
          ]} />
        </Section>

        {/* PRICE */}
        <Section>
          <H2>What our price includes</H2>
          <P>You may find the same model number listed elsewhere for less. We would rather acknowledge that openly than suggest otherwise.</P>
          <P>Our price reflects more than the device. It includes the version verified by our engineers, installation by trained technicians we employ, a written warranty with at-home service, long-term access to spare parts and support that remains available after the sale.</P>
          <P>When a device protects your front door, these are not optional extras. They are part of the product you are buying.</P>
          <P>If another provider offers the same verified version, installation, warranty and long-term service at a lower price — and confirms it all in writing — that may genuinely be the better deal.</P>
        </Section>

        {/* SECURITY */}
        <Section>
          <H2>Security, in plain words</H2>
          <P>Smart-home products do more than perform ordinary household tasks. A lock controls access to your home. A camera may capture private spaces. Switches, curtain controllers, cleaning robots and other connected devices may communicate through your home network or a manufacturer’s cloud service. We believe selling these products carries responsibilities beyond selling an ordinary appliance and we run our company accordingly.</P>
          <Checks items={[
            'We do not sell products that fail our technical and security review. Every device must meet our standards for reliability, access control, connectivity and data handling before it earns a place in our range.',
            'Where an account is required, it is set up on your phone using your own credentials. We do not retain access to your locks, cameras or personal accounts after handover.',
            'Before you buy, we explain which features require an internet connection, which continue to work offline and what information the manufacturer’s app may collect or process.',
            'If we become aware of a security issue affecting a product we sold, we contact the affected customers directly and explain the appropriate next steps. We do not wait to be asked.',
          ]} />
        </Section>

        {/* SAFETY */}
        <Section>
          <H2>Safety is part of the product</H2>
          <P>Smart-home devices interact with electricity, batteries, moving parts and the physical spaces around your family. A switch controls electrical loads. A curtain motor moves heavy fittings. A cleaning robot operates unattended. A smart lock must remain dependable during everyday use and emergencies.</P>
          <P>That is why we evaluate more than features and appearance. We review component quality, electrical compatibility, battery condition, heat management, mechanical reliability and installation requirements before adding a product to our range.</P>
          <P>We also install products according to their intended use and explain any important operating, charging or maintenance requirements during handover.</P>
          <P>No device is completely free from risk. Our responsibility is to reduce avoidable risks through careful product selection, proper installation and support when something goes wrong.</P>
        </Section>

        {/* WARRANTY */}
        <Section>
          <H2>The warranty, in plain words</H2>
          <P>Warranty periods and after-sales coverage vary by product. The exact terms are shown on each product page before purchase, so you can review them without surprises later. The way we handle a claim remains consistent:</P>
          <Checks items={[
            <><b className="text-slate-900">Covered</b> — manufacturing defects and hardware faults arising during normal use, within the stated warranty period.</>,
            <><b className="text-slate-900">Not covered</b> — accidental or physical damage, exposure to water beyond the product’s stated rating, misuse, or repair and modification by an unauthorized party.</>,
            <><b className="text-slate-900">How claims work</b> — contact our hotline. For smart locks, switches, curtain controllers, PDLC films and other products that require specialist handling, our own service team visits your home to inspect and service the product where coverage and location permit.</>,
            <><b className="text-slate-900">Response and turnaround</b> — we aim to respond quickly and resolve most service issues within one business day. When an immediate repair is not possible, we explain the reason, the next step and the expected timeline clearly.</>,
          ]} />
          <P>Warranty periods end. Our support does not. We continue to take calls and provide service assistance for products we sold years ago.</P>
        </Section>

        {/* PEOPLE */}
        <Section>
          <H2>The people who show up</H2>
          <P>Every installation is handled by RoyalGuardBD’s own salaried technicians — people we recruit, train and employ directly. We do not rely on commission-based installers or outsource the work. The same teams also handle service visits, so the technician working on your device has practical experience installing and servicing many products like it.</P>
          <P>You do not have to take our word for it. Years of completed installations and customer experiences are publicly available on our Facebook and YouTube channels. Review our past work, read the comments and customer reviews and judge the quality of our team for yourself before you buy.</P>
          {(s.facebook || s.youtube) && (
            <div className="mt-4 flex flex-wrap gap-x-7 gap-y-2 text-sm font-medium text-primary">
              {s.facebook && <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline"><Facebook size={14} /> RoyalGuardBD on Facebook ›</a>}
              {s.youtube && <a href={s.youtube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline"><Youtube size={15} /> RoyalGuardBD on YouTube ›</a>}
            </div>
          )}
        </Section>

        {/* CTA */}
        <section className="mt-14 grid items-center gap-6 rounded-2xl bg-[#2d2e2e] p-7 text-white sm:p-10 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="text-xl font-bold">Come see for yourself</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">The fastest way to evaluate us is in person. Every flagship lock is mounted and working at our brand outlet — bring your questions. {outlet}.</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link href="/book-meeting" className="rounded-md bg-primary px-6 py-3.5 text-sm font-bold text-white transition hover:bg-pdark">Book a Meeting</Link>
            <Link href="/experience-royalguardbd" className="rounded-md border border-white/60 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">Experience RoyalGuardBD</Link>
          </div>
        </section>

        {/* FALL SHORT */}
        <Section>
          <H2>Where we fall short</H2>
          <P>Every company’s website lists its strengths. Here is what we would rather you hear from us than find out afterwards.</P>
          <div className="mt-6 space-y-6">
            {SHORT.map(([t, d]) => (
              <div key={t} className="border-l-2 border-slate-300 pl-5">
                <h3 className="text-[15px] font-bold text-slate-900">{t}</h3>
                <p className="mt-1.5 text-[15px] leading-7 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
          <P>We update this section when something changes. If you have experienced something that belongs here, tell us — the hotline reaches a person.</P>
        </Section>

        {/* QUESTIONS */}
        <Section>
          <H2>Questions we’ll always answer</H2>
          <P>Before buying a smart device from anyone — including us — we suggest asking:</P>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {QUESTIONS.map((q, i) => (
              <li key={q} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 text-[15px] font-semibold text-slate-900">
                <span className="text-xs font-bold text-primary">{String(i + 1).padStart(2, '0')}</span>{q}
              </li>
            ))}
          </ol>
          <P>Our answers are on this page. We are happy to repeat them on the phone.</P>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={tel(hotline)} className="inline-flex items-center gap-2.5 rounded-md bg-primary px-6 py-3.5 text-sm font-bold text-white transition hover:bg-pdark"><Phone size={15} /> Call {hotline}</a>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-md border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-slate-50"><WhatsAppIcon /> WhatsApp us</a>}
          </div>
        </Section>
      </div>
    </div>
  );
}
