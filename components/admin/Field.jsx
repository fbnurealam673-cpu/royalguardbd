'use client';
import { useState } from 'react';
import { Upload, X, Images, Star } from 'lucide-react';
import { uploadFile, uploadVideo } from '@/lib/clientUpload';
import SafeImg from '@/components/SafeImg';
import MediaPicker from './MediaPicker';
import SeoPanel from './SeoPanel';
import ProductPick from './ProductPick';
import SectionsField from './SectionsField';
import HeroSlide from '@/components/HeroSlide';

export default function Field({ f, value, onChange, options = [], form, resource }) {
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  const [pct, setPct] = useState(null);
  const label = <label className="mb-1 block text-sm font-medium text-slate-700">{f.label}{f.required && <span className="text-red-500"> *</span>}{f.hint && <span className="mt-0.5 block text-xs font-normal text-slate-400">{f.hint}</span>}{f.max && <span className={`mt-0.5 block text-xs font-normal ${String(value ?? '').length > f.max ? 'text-amber-600' : 'text-slate-400'}`}>{String(value ?? '').length} / {f.max}</span>}</label>;
  const v = value ?? '';

  async function pick(e, multi) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const file of files) urls.push(await uploadFile(file));
      onChange(multi ? [v, ...urls].filter(Boolean).join(',') : urls[0]);
    } catch (er) { alert(er.message); }
    setBusy(false); e.target.value = '';
  }

  if (f.type === 'bannerPreview') {
    if (!form?.image) return null;
    return (
      <div>
        <div className="mb-1 text-sm font-medium text-slate-700">Preview (ডেস্কটপে এভাবে দেখাবে)</div>
        <div className="relative aspect-[3/1] overflow-hidden rounded-lg border bg-slate-100"><div className="absolute inset-0"><HeroSlide b={form} preview /></div></div>
      </div>
    );
  }
  if (f.type === 'seoPanel') return <SeoPanel form={form || {}} resource={resource} />;
  if (f.type === 'galleryAlts') {
    // one alt text per gallery image (the main image uses the "Main image alt text" field); stored as JSON {url: alt}
    const urls = String(form?.images || '').split(',').filter(Boolean).slice(1);
    if (!urls.length) return null;
    let map = {};
    try { map = JSON.parse(v || '{}') || {}; } catch {}
    const setAlt = (u, t) => {
      const m = { ...map, [u]: t };
      Object.keys(m).forEach((k) => { if (!m[k]) delete m[k]; });
      onChange(Object.keys(m).length ? JSON.stringify(m) : '');
    };
    return (
      <div>{label}
        <div className="space-y-2">
          {urls.map((u, i) => (
            <div key={u + i} className="flex items-center gap-2">
              <SafeImg src={u} alt="" className="h-10 w-10 shrink-0 rounded border object-cover" />
              <input value={map[u] || ''} onChange={(e) => setAlt(u, e.target.value)} placeholder={`ছবি ${i + 2} এর alt text`} className="input" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (f.type === 'productPick') return <div>{label}<ProductPick value={value} onChange={onChange} /></div>;
  if (f.type === 'sections') return <div>{label}<SectionsField value={value} onChange={onChange} /></div>;
  if (f.type === 'bool') {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" /> {f.label}
      </label>
    );
  }
  if (f.type === 'textarea') return <div>{label}<textarea rows={4} value={v} onChange={(e) => onChange(e.target.value)} className="input" /></div>;
  if (f.type === 'color') return <div>{label}<input type="color" value={v || '#1d4ed8'} onChange={(e) => onChange(e.target.value)} className="h-10 w-20 cursor-pointer rounded border" /> <span className="ml-2 text-sm text-slate-500">{v}</span></div>;
  if (f.type === 'select') {
    return (
      <div>{label}
        <select value={v} onChange={(e) => onChange(e.target.value)} className="input">
          <option value="">{f.name === "parentId" ? "— None (main category) —" : "— select —"}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    );
  }
  if (f.type === 'productImages') {
    // stored as one comma list: first = main image, the rest = gallery
    const all = String(v).split(',').filter(Boolean);
    const main = all[0] || '';
    const gallery = all.slice(1);
    const save = (m, g) => onChange([m, ...g].filter(Boolean).join(','));
    const upload = async (e, asMain) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      setBusy(true);
      try {
        const urls = [];
        for (const file of files) urls.push(await uploadFile(file));
        asMain ? save(urls[0], gallery) : save(main, [...gallery, ...urls]);
      } catch (er) { alert(er.message); }
      setBusy(false); e.target.value = '';
    };
    const tile = 'relative h-24 w-24 overflow-hidden rounded-lg border bg-slate-50';
    const addBtn = 'flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-slate-500 hover:border-primary hover:text-primary';
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"><Star size={14} className="text-amber-500" /> মেইন ছবি <span className="text-xs font-normal text-slate-400">(কার্ড ও প্রোডাক্ট পেজের বড় ছবি)</span></div>
          <div className="flex flex-wrap items-center gap-2">
            {main ? (
              <div className={tile + ' ring-2 ring-amber-400'}>
                <SafeImg src={main} alt="" className="h-full w-full object-cover" />
                <button type="button" aria-label="Remove main image" onClick={() => save('', gallery)} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"><X size={12} /></button>
              </div>
            ) : (
              <>
                <label className={addBtn}><Upload size={16} />{busy ? '...' : 'Upload'}<input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e, true)} /></label>
                <button type="button" onClick={() => setLib('main')} className={addBtn}><Images size={16} />Library</button>
              </>
            )}
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"><Images size={14} className="text-primary" /> গ্যালারি ছবি <span className="text-xs font-normal text-slate-400">(প্রোডাক্ট ক্লিক করলে সিঙ্গেল পেজে মেইন ছবির পাশে দেখাবে)</span></div>
          <div className="flex flex-wrap items-center gap-2">
            {gallery.map((u, i) => (
              <div key={u + i} className={tile}>
                <SafeImg src={u} alt="" className="h-full w-full object-cover" />
                <button type="button" aria-label="Remove" onClick={() => save(main, gallery.filter((_, k) => k !== i))} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"><X size={12} /></button>
                <button type="button" title="মেইন ছবি বানান" onClick={() => save(u, [main, ...gallery.filter((_, k) => k !== i)].filter(Boolean))} className="absolute bottom-0.5 left-0.5 rounded bg-black/60 px-1 py-0.5 text-[10px] text-white">মেইন</button>
              </div>
            ))}
            <label className={addBtn}><Upload size={16} />{busy ? '...' : 'Upload'}<input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e, false)} /></label>
            <button type="button" onClick={() => setLib('gallery')} className={addBtn}><Images size={16} />Library</button>
          </div>
        </div>
        {lib && <MediaPicker multi={lib === 'gallery'} exclude={all} onClose={() => setLib(false)} onDone={(urls) => { lib === 'main' ? save(urls[0], gallery) : save(main, [...gallery, ...urls]); setLib(false); }} />}
      </div>
    );
  }
  if (f.type === 'image' || f.type === 'images') {
    const multi = f.type === 'images';
    const list = String(v).split(',').filter(Boolean);
    return (
      <div>{label}
        <div className="flex flex-wrap items-center gap-2">
          {list.map((u, i) => (
            <div key={u + i} className="relative h-20 w-20 overflow-hidden rounded-lg border bg-slate-50">
              <SafeImg src={u} alt="" className="h-full w-full object-cover" />
              <button type="button" aria-label="Remove" onClick={() => onChange(list.filter((_, k) => k !== i).join(','))} className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"><X size={12} /></button>
            </div>
          ))}
          {(multi || !list.length) && (
            <>
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-slate-500 hover:border-primary hover:text-primary">
                <Upload size={16} />{busy ? '...' : 'Upload'}
                <input type="file" accept="image/*" multiple={multi} className="hidden" onChange={(e) => pick(e, multi)} />
              </label>
              <button type="button" onClick={() => setLib(true)} className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-slate-500 hover:border-primary hover:text-primary"><Images size={16} />Library</button>
            </>
          )}
        </div>
        {lib && <MediaPicker multi={multi} onClose={() => setLib(false)} onDone={(urls) => { onChange(multi ? [v, ...urls].filter(Boolean).join(',') : urls[0]); setLib(false); }} />}
      </div>
    );
  }
  if (f.type === 'video') {
    const isFile = /^\/uploads\/|\.(mp4|webm)(\?|#|$)/i.test(v);
    const ytm = String(v).match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
    const upVideo = async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      setPct(0);
      try { onChange(await uploadVideo(file, setPct)); } catch (er) { alert(er.message); }
      setPct(null);
    };
    return (
      <div>{label}
        <div className="flex gap-2">
          <input value={v} onChange={(e) => onChange(e.target.value)} placeholder="https://youtu.be/... অথবা ডান পাশে ভিডিও আপলোড করুন" className="input" disabled={pct !== null} />
          <label className={`btn-outline shrink-0 cursor-pointer px-3 text-sm ${pct !== null ? 'pointer-events-none opacity-60' : ''}`}><Upload size={14} />{pct !== null ? pct + '%' : 'ভিডিও আপলোড'}
            <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={upVideo} />
          </label>
        </div>
        {pct !== null && (
          <div className="mt-2">
            <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-primary transition-all" style={{ width: pct + '%' }} /></div>
            <p className="mt-1 text-xs text-slate-500">আপলোড হচ্ছে... {pct}% — পেজ বন্ধ করবেন না।</p>
          </div>
        )}
        {pct === null && v && isFile && <video src={v} controls preload="metadata" className="mt-2 aspect-video w-full max-w-sm rounded-lg bg-black" />}
        {pct === null && ytm && <img src={`https://i.ytimg.com/vi/${ytm[1]}/mqdefault.jpg`} alt="" className="mt-2 aspect-video w-full max-w-[12rem] rounded-lg object-cover" />}
      </div>
    );
  }
  return <div>{label}<input type={f.type === 'number' ? 'number' : 'text'} value={v} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} className="input" /></div>;
}
