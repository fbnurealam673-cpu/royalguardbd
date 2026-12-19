'use client';
import { useEffect, useState } from 'react';
import Field from './Field';

const GROUPS = [
  { id: 'appearance', title: 'Logo, Color & Font', fields: [
    { name: 'logoHeight', label: 'Logo height — desktop (px, 20–120)', type: 'number' }, { name: 'logoHeightMobile', label: 'Logo height — mobile (px, 20–120)', type: 'number' },
    { name: 'textColor', label: 'Text color', type: 'color' }, { name: 'bgColor', label: 'Background color', type: 'color' }, { name: 'footerColor', label: 'Footer color', type: 'color' },
    { name: 'font', label: 'Font', type: 'select', options: ['Inter', 'Poppins', 'Montserrat', 'Roboto', 'Open Sans', 'Hind Siliguri', 'Noto Sans Bengali', 'Noto Serif Bengali', 'Baloo Da 2', 'Tiro Bangla'].map((v) => ({ value: v, label: v })) },
  ] },
  { id: 'general', title: 'General', fields: [
    { name: 'siteName', label: 'Website name', type: 'text' }, { name: 'tagline', label: 'Tagline', type: 'text' },
    { name: 'logo', label: 'Logo (empty = show name as text)', type: 'image' }, { name: 'primaryColor', label: 'Main color (buttons, header, footer)', type: 'color' },
  ] },
  { id: 'marquee', title: 'Top marquee bar', fields: [{ name: 'marquee', label: 'Scrolling text (empty = hide bar)', type: 'textarea' }] },
  { id: 'hero', title: 'Hero section (হোম পেজের উপরের বড় অংশ)', note: 'Hero ছবি যোগ করতে Banners মেনুতে গিয়ে Position = "Hero slider" দিয়ে ৩–৪টি ছবি দিন। ছবির উপর লেখা, বাটন, মোবাইলের আলাদা ছবি — সব Banners ফর্মেই আছে।', fields: [
    { name: 'heroMode', label: 'Hero style', type: 'select', options: [
      { value: 'auto', label: 'Auto — Hero ছবি থাকলে স্লাইডার, না থাকলে নিচের লেখার ডিজাইন' },
      { value: 'slider', label: 'Image slider (Hero ছবির স্লাইডার)' },
      { value: 'text', label: 'Text hero (আগের লেখা-ওয়ালা ডিজাইন)' },
    ] },
    { name: 'heroInterval', label: 'Auto slide সময় (সেকেন্ড)', hint: '৩–৭ সেকেন্ড ভালো। ০ দিলে অটো স্লাইড বন্ধ থাকবে (তীর/ডট দিয়ে নিজে স্লাইড হবে)।', type: 'number' },
    { name: 'heroTitle', label: 'Text hero — Title', type: 'text' }, { name: 'heroSub', label: 'Text hero — Sub title', type: 'text' }, { name: 'heroBadge', label: 'Text hero — Badge text', type: 'text' },
    { name: 'heroBtn1Text', label: 'Hero button 1 — text', type: 'text' }, { name: 'heroBtn1Link', label: 'Hero button 1 — link', type: 'text' },
    { name: 'heroBtn2Text', label: 'Hero button 2 — text', type: 'text' }, { name: 'heroBtn2Link', label: 'Hero button 2 — link', type: 'text' },
  ] },
  { id: 'home', title: 'Home page texts & section order', note: 'Section order: write the names separated by commas. Remove a name to hide that section. Names: stats, clients, featured, stories, standard, faq, products, contact, inquiry', fields: [
    { name: 'homeSections', label: 'Section order (comma separated)', type: 'text' },
    { name: 'clientsTitle', label: 'Clients — title', type: 'text' },
    { name: 'featuredTitle', label: 'Featured product — title', type: 'text' },
    { name: 'storiesTitle', label: 'Stories — title', type: 'text' }, { name: 'storiesSub', label: 'Stories — sub text', type: 'text' },
    { name: 'standardTitle', label: 'Standard — title', type: 'text' }, { name: 'standardSub', label: 'Standard — sub text', type: 'text' },
    { name: 'faqTitle', label: 'FAQ — title', type: 'text' },
    { name: 'productsTitle', label: 'Products — title', type: 'text' }, { name: 'productsSub', label: 'Products — sub text', type: 'text' },
    { name: 'contactTitle', label: 'Contact — title', type: 'text' },
    { name: 'inquiryTitle', label: 'Inquiry form — title', type: 'text' }, { name: 'inquirySub', label: 'Inquiry form — sub text', type: 'text' },
  ] },
  { id: 'contact', title: 'Contact & Footer', fields: [
    { name: 'phone', label: 'Phone', type: 'text' }, { name: 'phone2', label: 'Second phone', type: 'text' }, { name: 'openingHours', label: 'Opening hours', type: 'text' }, { name: 'mapUrl', label: 'Google Maps link', type: 'text' }, { name: 'businessName', label: 'Legal business name (for Google)', type: 'text' }, { name: 'bookMeetingText', label: 'Header meeting button text', type: 'text' }, { name: 'bookMeetingLink', label: 'Header meeting button link', type: 'text' }, { name: 'lang', label: 'Site language code (en / bn)', type: 'text' }, { name: 'email', label: 'Email', type: 'text' }, { name: 'address', label: 'Address', type: 'text' },
    { name: 'footerAbout', label: 'Footer about text', type: 'textarea' }, { name: 'copyright', label: 'Copyright text', type: 'text' },
  ] },
  { id: 'affiliate', title: 'Affiliate page images (/affiliate)', note: 'Affiliate পেজের ৪টি প্রোডাক্ট ছবি। Page design edit → affiliates-এ ছবি দিলে সেটাই দেখাবে, এগুলো তখন ব্যাকআপ। সাদা/স্বচ্ছ ব্যাকগ্রাউন্ডের ছবি (PNG) ভালো।', fields: [
    { name: 'affHeroImage', label: 'Hero image (top, on the pink circle — tall smart lock, PNG)', type: 'image' },
    { name: 'affLockImage', label: 'Row 01 image (smart lock)', type: 'image' },
    { name: 'affSwitchImage', label: 'Row 04 image (smart switch)', type: 'image' },
    { name: 'affSwitchDarkImage', label: 'Friend-benefit card image (black switch)', type: 'image' },
  ] },
  { id: 'social', title: 'Social media links', note: 'Footer-এ আইকন হয়ে দেখাবে। যেটা খালি রাখবেন সেটা দেখাবে না।', fields: [
    { name: 'facebook', label: 'Facebook page URL', type: 'text', placeholder: 'https://facebook.com/yourpage' },
    { name: 'instagram', label: 'Instagram URL', type: 'text', placeholder: 'https://instagram.com/yourname' },
    { name: 'tiktok', label: 'TikTok URL', type: 'text', placeholder: 'https://tiktok.com/@yourname' },
    { name: 'youtube', label: 'YouTube channel URL', type: 'text', placeholder: 'https://youtube.com/@yourchannel' },
    { name: 'twitter', label: 'X (Twitter) URL', type: 'text', placeholder: 'https://x.com/yourname' },
    { name: 'whatsapp', label: 'WhatsApp number', hint: 'দিলে সাইটের নিচে ডানে সবুজ WhatsApp বাটন দেখাবে। যেমন 01700000000', type: 'text', placeholder: '01XXXXXXXXX' },
  ] },
  { id: 'payment', title: 'Payment & Delivery', fields: [
    { name: 'bkashNumber', label: 'bKash number', type: 'text' }, { name: 'nagadNumber', label: 'Nagad number', type: 'text' },
    { name: 'deliveryDhaka', label: 'Delivery charge — inside Dhaka (৳)', type: 'number' }, { name: 'deliveryOutside', label: 'Delivery charge — outside Dhaka (৳)', type: 'number' },
  ] },
  { id: 'seo', title: 'SEO & Google Search Console', note: 'Search Console-এ সাইট যোগ করার সময় "HTML tag" পদ্ধতি বেছে নিন, তারপর নিচের ঘরে কোড বসান। Sitemap: /sitemap.xml', fields: [
    { name: 'siteUrl', label: 'Website URL', hint: 'আপনার ডোমেইন, শেষে / ছাড়া। Sitemap ও share preview-এর জন্য দরকার।', type: 'text', placeholder: 'https://yourdomain.com' },
    { name: 'metaTitle', label: 'SEO meta title (home page)', hint: 'খালি থাকলে Website name | Tagline ব্যবহার হবে।', type: 'text', max: 60 },
    { name: 'metaDescription', label: 'Google description (home page)', hint: '১৫০–১৬০ অক্ষরের মধ্যে লিখলে ভালো। খালি থাকলে footer about text ব্যবহার হবে।', type: 'textarea', max: 160 },
    { name: 'metaKeywords', label: 'Meta keywords (comma দিয়ে)', hint: 'Google এটা ব্যবহার করে না, অন্য কিছু সার্চ ইঞ্জিন দেখতে পারে।', type: 'text' },
    { name: 'ogImage', label: 'Share image (Facebook/WhatsApp-এ লিংক দিলে যে ছবি আসবে, 1200×630)', type: 'image' },
    { name: 'favicon', label: 'Favicon (ব্রাউজার ট্যাবের ছোট আইকন, চারকোনা ছবি)', type: 'image' },
    { name: 'fbDomainVerify', label: 'Meta (Facebook) domain verification code', hint: '<meta name="facebook-domain-verification" content="এই অংশটুকু" />', type: 'text' },
    { name: 'gscVerify', label: 'Google Search Console verification code', hint: '<meta name="google-site-verification" content="এই অংশটুকু" />', type: 'text', placeholder: 'abc123XYZ...' },
    { name: 'bingVerify', label: 'Bing Webmaster verification code (optional)', type: 'text' },
  ] },
  { id: 'tracking', title: 'Analytics, Tag Manager & Ads pixels', note: 'GTM-এর ভেতরে যদি আগেই GA4 ট্যাগ বসান, তাহলে নিচে GA4 ID খালি রাখুন — নাহলে একই ভিজিট দুইবার গোনা হবে।', fields: [
    { name: 'gtmId', label: 'Google Tag Manager ID', type: 'text', placeholder: 'GTM-XXXXXXX' },
    { name: 'gaId', label: 'Google Analytics 4 Measurement ID', type: 'text', placeholder: 'G-XXXXXXXXXX' },
    { name: 'fbPixelId', label: 'Facebook (Meta) Pixel ID', hint: 'Meta Events Manager → Data sources → আপনার Pixel → ID (শুধু সংখ্যা)। বসালে PageView, ViewContent, AddToCart, InitiateCheckout, Purchase নিজে থেকেই যাবে।', type: 'text', placeholder: '1234567890123456' },
    { name: 'tiktokPixelId', label: 'TikTok Pixel ID', type: 'text', placeholder: 'C1234567890ABCDEF' },
  ] },
];

const TOOLS = [
  ['gtmId', 'Tag Manager'], ['gaId', 'Analytics 4'], ['gscVerify', 'Search Console'], ['fbPixelId', 'Facebook Pixel'], ['tiktokPixelId', 'TikTok Pixel'],
];

export default function SettingsForm({ ids = ['general', 'marquee', 'hero', 'contact', 'social', 'payment'], title = 'Settings', password = true, status = false }) {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(true);
  const [pw, setPw] = useState({ current: '', next: '' });
  const [pwMsg, setPwMsg] = useState('');
  useEffect(() => { fetch('/api/admin/settings').then((r) => r.json()).then(setS); }, []);
  if (!s) return <p className="text-slate-400">Loading...</p>;

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    const r = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
    const d = await r.json().catch(() => ({}));
    setOk(r.ok);
    setMsg(r.ok ? 'Saved ✓ — সাইটে পরিবর্তন দেখতে পেজ রিফ্রেশ করুন' : d.error || 'Error');
  };
  const changePw = async (e) => {
    e.preventDefault();
    const r = await fetch('/api/admin/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pw) });
    const d = await r.json();
    setPwMsg(r.ok ? 'Password changed ✓' : d.error);
    if (r.ok) setPw({ current: '', next: '' });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      {status && (
        <div className="rounded-xl bg-white p-5">
          <h2 className="mb-3 font-semibold">Connection status</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {TOOLS.map(([k, label]) => (
              <div key={k} className={`rounded-lg border px-3 py-2 text-sm ${s[k] ? 'border-green-200 bg-green-50 text-green-700' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
                <div className="font-medium">{label}</div><div className="text-xs">{s[k] ? '● Connected' : '○ Not set'}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Auto events: view_item, add_to_cart, begin_checkout, purchase — GA4, Facebook ও TikTok-এ নিজে থেকেই যাবে। Sitemap: <a href="/sitemap.xml" target="_blank" className="text-primary underline">/sitemap.xml</a></p>
        </div>
      )}
      <form onSubmit={save} className="space-y-5">
        {GROUPS.filter((g) => ids.includes(g.id)).map(({ title, note, fields }) => (
          <div key={title} className="space-y-4 rounded-xl bg-white p-5">
            <div><h2 className="font-semibold">{title}</h2>{note && <p className="mt-1 text-xs text-slate-500">{note}</p>}</div>
            {fields.map((f) => <Field key={f.name} f={f} options={f.options} value={s[f.name]} onChange={(v) => setS({ ...s, [f.name]: v })} />)}
          </div>
        ))}
        <div className="flex items-center gap-3">
          <button className="btn-solid px-6 py-2.5 text-sm">Save settings</button>
          {msg && <span className={`text-sm ${ok ? 'text-green-600' : 'text-red-600'}`}>{msg}</span>}
        </div>
      </form>
      {password && <form onSubmit={changePw} className="space-y-3 rounded-xl bg-white p-5">
        <h2 className="font-semibold">Change admin password</h2>
        <input type="password" required placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className="input" />
        <input type="password" required placeholder="New password (min 6)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className="input" />
        <button className="btn-outline px-5 py-2 text-sm">Update password</button>
        {pwMsg && <span className="ml-3 text-sm">{pwMsg}</span>}
      </form>}
    </div>
  );
}
