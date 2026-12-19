import Link from 'next/link';
import { Phone, Mail, MapPin, Facebook, Instagram, Youtube, Twitter } from 'lucide-react';
import { waLink } from '@/lib/utils';

const TikTok = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M19.6 6.7a5.4 5.4 0 0 1-3.3-1.1 5.4 5.4 0 0 1-2-3.1h-3.4v12.6a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.1a6.1 6.1 0 0 0-.8-.1 6 6 0 1 0 6 6V9a8.8 8.8 0 0 0 5.2 1.7V7.3c-.3 0-.6-.1-.9-.2v-.4Z" /></svg>
);
const WhatsApp = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.1-3.4-8.3Zm-8.5 18.2c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.2C2.1 6.5 6.5 2.1 12 2.1c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8Z" /></svg>
);

export default function Footer({ s, categories, quick = [], support = [], legal = [] }) {
  const socials = [
    ['Facebook', s.facebook, Facebook], ['Instagram', s.instagram, Instagram], ['TikTok', s.tiktok, TikTok],
    ['YouTube', s.youtube, Youtube], ['X', s.twitter, Twitter], ['WhatsApp', waLink(s.whatsapp), WhatsApp],
  ].filter(([, url]) => url);
  const toLinks = (rows, fallback) => (rows.length ? rows.map((r) => [r.label, r.link]) : fallback);
  const cols = [
    ['Quick Links', toLinks(quick, [['Products', '/shop'], ['Compare', '/compare'], ['About Us', '/about']])],
    ['Support', toLinks(support, [['Book a Meeting', '/book-meeting'], ['Support Request', '/support'], ['Contact Us', '/contact'], ['Track Order', '/track']])],
    ['Legal', toLinks(legal, [['Terms & Conditions', '/terms'], ['Privacy Policy', '/privacy'], ['Return & Refund', '/refund']])],
  ];
  return (
    <footer style={{ background: s.footerColor }} className="mt-10 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr]">
        <div className="space-y-4 text-sm text-white/70">
          {s.logo ? <img src={s.logo} alt={s.siteName} loading="lazy" className="h-12 w-auto" /> : <p className="text-3xl font-bold text-white">{s.siteName}</p>}
          <p className="leading-7">{s.footerAbout}</p>
          <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full border border-white/25 px-4 py-2"><b>130K+</b> followers</span><span className="rounded-full border border-white/25 px-4 py-2"><b>80K+</b> subscribers</span></div>
          <div className="flex flex-wrap gap-2">{socials.map(([name, url, Icon]) => <a key={name} href={url} aria-label={name} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/25 p-2.5 hover:text-white"><Icon size={16} /></a>)}</div>
        </div>
        {cols.slice(0, 2).map(([title, links]) => (
          <div key={title}><h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-white/50">{title}</h4><ul className="space-y-3 text-sm">{links.map(([l, h]) => <li key={h}><Link href={h} className="hover:text-primary">{l}</Link></li>)}</ul></div>
        ))}
        <div><h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-white/50">Contact Info</h4>
          <address className="space-y-3 text-sm not-italic">
            <p className="flex gap-3"><MapPin size={16} className="shrink-0 text-primary" />{s.address}</p>
            <p className="flex gap-3"><Phone size={16} className="shrink-0 text-primary" />{[s.phone2, s.phone].filter(Boolean).join(', ')}</p>
            <p className="flex gap-3 break-all"><Mail size={16} className="shrink-0 text-primary" />{s.email}</p>
          </address></div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-4"><img src="https://smartlife.com.bd/img/payments/sslcommerz-pay-with.png" alt="Payment methods" loading="lazy" className="w-full rounded-lg bg-white p-2" /></div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 border-t border-white/15 px-4 py-5 text-xs text-white/60">
        <span>{s.copyright}</span>
        <Link href="/track">Track Order</Link>
      </div>
    </footer>
  );
}
