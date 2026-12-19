'use client';
import { useEffect, useMemo, useState } from 'react';
import { Check, X, AlertTriangle } from 'lucide-react';
import { slugify } from '@/lib/utils';

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const has = (text, kw) => !!kw && norm(text).includes(norm(kw));
const wordCount = (s) => norm(s).split(' ').filter(Boolean).length;
const keywords = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + '…' : String(s));

// bold the focus keyword inside the preview text
function Marked({ text, kw }) {
  if (!kw || !has(text, kw)) return text;
  const i = norm(text).indexOf(norm(kw));
  // positions only line up when normalising did not change the text; fall back to plain text otherwise
  if (String(text).toLowerCase().indexOf(String(kw).toLowerCase().trim()) !== i) return text;
  const k = String(kw).trim().length;
  return <>{text.slice(0, i)}<b>{text.slice(i, i + k)}</b>{text.slice(i + k)}</>;
}

// Live Google preview + keyword checklist (like Yoast). Works for products and categories.
export default function SeoPanel({ form, resource }) {
  const [site, setSite] = useState({ siteName: '', siteUrl: '' });
  useEffect(() => {
    fetch('/api/admin/settings').then((r) => r.json()).then((d) => setSite({ siteName: d.siteName || '', siteUrl: d.siteUrl || '' })).catch(() => {});
  }, []);

  const isProduct = resource === 'products';
  const kw = String(form.focusKeyword || '').trim();
  const secondary = keywords(form.secondaryKeywords);
  const name = String(form.name || form.title || '');
  const metaTitle = String(form.metaTitle || '').trim();
  const metaDesc = String(form.metaDescription || '').trim();
  const desc = String(form.description || '');
  const alt = String(form.imageAlt || '').trim() || name;

  const title = metaTitle || (name ? `${name} | ${site.siteName}` : '');
  const origin = (site.siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/$/, '');
  const slug = form.id ? '' : slugify(name);
  const path = isProduct ? 'product' : resource === 'pages' ? 'page' : 'category';
  const shownDesc = metaDesc || clip(desc.replace(/\s+/g, ' ').trim(), 160) || `${name} — সেরা দামে কিনুন`;

  const { checks, score } = useMemo(() => {
    const list = [];
    const add = (ok, w, label, tip) => list.push({ ok, w, label, tip });
    add(!!kw, 2, 'Focus keyword দেওয়া আছে', 'একটা প্রধান কীওয়ার্ড দিন, নিচের চেকগুলো সেটার ওপর হবে।');
    if (kw) {
      add(has(name, kw), 2, 'প্রোডাক্ট/ক্যাটাগরির নামে keyword আছে', 'নামের মধ্যে focus keyword রাখার চেষ্টা করুন।');
      const t = metaTitle || name;
      add(has(t, kw) ? (norm(t).indexOf(norm(kw)) <= 20 ? true : 'warn') : false, 2, 'Meta title-এ keyword আছে (শুরুর দিকে হলে ভালো)', 'Meta title-এর শুরুর দিকে keyword বসান।');
      add(has(metaDesc, kw), 2, 'Meta description-এ keyword আছে', 'Meta description-এ keyword একবার স্বাভাবিকভাবে লিখুন।');
      add(has(alt, kw), 2, 'ছবির alt text-এ keyword আছে', 'Main image alt text-এ keyword রাখুন।');
      if (isProduct) add(has(desc.slice(0, 200), kw), 1, 'Description-এর শুরুতে keyword আছে', 'Description-এর প্রথম এক-দুই লাইনে keyword আনুন।');
      if (/[a-z0-9]/i.test(kw)) {
        const s = form.slug || slug;
        add(s ? s.includes(slugify(kw)) : 'warn', 1, 'URL-এ keyword আছে', 'নামে ইংরেজি keyword থাকলে URL-এ নিজে থেকেই আসবে।');
      }
    }
    const tl = (metaTitle || name).length;
    add(tl >= 30 && tl <= 60 ? true : tl ? 'warn' : false, 1, `Title-এর দৈর্ঘ্য ৩০–৬০ (এখন ${tl})`, 'খুব ছোট বা ৬০-এর বেশি হলে Google কেটে দেয়।');
    const dl = metaDesc.length;
    add(dl >= 120 && dl <= 160 ? true : dl ? 'warn' : false, 1, `Meta description-এর দৈর্ঘ্য ১২০–১৬০ (এখন ${dl})`, 'নিজে লিখুন, ১২০–১৬০ অক্ষরের মধ্যে।');
    if (isProduct) add(wordCount(desc) >= 50 ? true : wordCount(desc) >= 20 ? 'warn' : false, 1, `Description কমপক্ষে ৫০ শব্দ (এখন ${wordCount(desc)})`, 'বিস্তারিত description Google-কে প্রোডাক্ট বুঝতে সাহায্য করে।');
    add(secondary.length >= 2 ? true : secondary.length ? 'warn' : false, 1, `Secondary keyword ২টি বা বেশি (এখন ${secondary.length})`, 'কাছাকাছি অর্থের আরও কয়েকটা keyword দিন।');
    if (secondary.length) {
      const pool = `${name} ${metaTitle} ${metaDesc} ${desc}`;
      const used = secondary.filter((k) => has(pool, k)).length;
      add(used === secondary.length ? true : used ? 'warn' : false, 1, `Secondary keyword লেখায় ব্যবহার হয়েছে (${used}/${secondary.length})`, 'Description বা meta description-এ এগুলো স্বাভাবিকভাবে ব্যবহার করুন।');
    }
    const total = list.reduce((t, c) => t + c.w, 0);
    const got = list.reduce((t, c) => t + (c.ok === true ? c.w : c.ok === 'warn' ? c.w / 2 : 0), 0);
    return { checks: list, score: Math.round((got / total) * 100) };
  }, [kw, name, metaTitle, metaDesc, desc, alt, form.slug, form.secondaryKeywords, slug, isProduct]);

  const tone = score >= 80 ? 'bg-green-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500';
  const toneText = score >= 80 ? 'text-green-700' : score >= 50 ? 'text-amber-700' : 'text-red-700';
  const Icon = ({ ok }) => (ok === true ? <Check size={14} className="mt-0.5 shrink-0 text-green-600" /> : ok === 'warn' ? <AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-500" /> : <X size={14} className="mt-0.5 shrink-0 text-red-500" />);

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      <div>
        <div className="mb-1.5 text-sm font-medium text-slate-700">Google-এ এভাবে দেখাবে (preview)</div>
        <div className="overflow-hidden rounded-lg border bg-white p-3">
          <div className="truncate text-xs text-slate-600">{origin.replace(/^https?:\/\//, '')} › {path}{(form.slug || slug) ? ` › ${form.slug || slug}` : ''}</div>
          <div className="mt-0.5 text-lg leading-snug text-[#1a0dab]">{title ? <Marked text={clip(title, 60)} kw={kw} /> : <span className="text-slate-300">শিরোনাম এখানে দেখাবে</span>}</div>
          <div className="mt-0.5 text-sm leading-snug text-slate-600"><Marked text={clip(shownDesc, 160)} kw={kw} /></div>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm font-medium text-slate-700">
          <span>SEO স্কোর</span>
          <span className={`font-semibold ${toneText}`}>{score}/100</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className={`h-full ${tone} transition-all`} style={{ width: score + '%' }} /></div>
        <ul className="mt-3 space-y-1.5">
          {checks.map((c, i) => (
            <li key={i} className="flex gap-2 text-xs text-slate-700">
              <Icon ok={c.ok} />
              <span>{c.label}{c.ok !== true && <span className="block text-slate-400">{c.tip}</span>}</span>
            </li>
          ))}
        </ul>
      </div>

      {secondary.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {secondary.map((k) => {
            const used = has(`${name} ${metaTitle} ${metaDesc} ${desc}`, k);
            return <span key={k} className={`rounded-full border px-2 py-0.5 text-xs ${used ? 'border-green-200 bg-green-50 text-green-700' : 'border-slate-200 bg-white text-slate-500'}`}>{used ? '✓ ' : ''}{k}</span>;
          })}
        </div>
      )}
    </div>
  );
}
