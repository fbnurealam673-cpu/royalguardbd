'use client';
import { useState } from 'react';
import { Upload, Images, X, ChevronLeft, ChevronRight, Link2 } from 'lucide-react';
import { uploadFile } from '@/lib/clientUpload';
import SafeImg from '@/components/SafeImg';
import MediaPicker from './MediaPicker';

export const MAX_IMAGES = 10;
const clean = (arr) => [...new Set(arr.map((s) => String(s || '').trim()).filter(Boolean))].slice(0, MAX_IMAGES);

// Several images for one hero (they slide on the website).
// update(fn) gets the CURRENT list and returns the new one, so an upload that finishes late
// never wipes out other changes made on the page while it was uploading.
export default function MultiImageInput({ label, value, update, hint }) {
  const list = Array.isArray(value) ? value : [];
  const [busy, setBusy] = useState('');
  const [lib, setLib] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [link, setLink] = useState('');
  const full = list.length >= MAX_IMAGES;
  const add = (urls) => update((cur) => clean([...cur, ...urls]));
  const move = (k, d) => update((cur) => { const a = [...cur]; const j = k + d; if (j < 0 || j >= a.length) return a; [a[k], a[j]] = [a[j], a[k]]; return a; });
  const remove = (k) => update((cur) => cur.filter((_, x) => x !== k));

  const pick = async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    const take = files.slice(0, Math.max(0, MAX_IMAGES - list.length));
    if (take.length < files.length) alert(`সর্বোচ্চ ${MAX_IMAGES}টি ছবি দেওয়া যায়। প্রথম ${take.length}টি আপলোড হচ্ছে।`);
    for (const [k, file] of take.entries()) {
      setBusy(`${k + 1}/${take.length}`);
      try { add([await uploadFile(file)]); } catch (er) { alert(er.message); break; }
    }
    setBusy('');
  };
  const addLink = () => {
    const v = link.trim();
    if (!/^(\/(?!\/)|https:\/\/)/i.test(v)) return alert('লিংক https:// অথবা / দিয়ে শুরু হতে হবে।');
    add([v]); setLink(''); setShowLink(false);
  };
  const box = 'flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-slate-500 hover:border-primary hover:text-primary';
  const tool = 'rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80 disabled:opacity-30';

  return (
    <div>
      <div className="mb-1 text-xs font-semibold">{label} <span className="font-normal text-slate-400">({list.length}/{MAX_IMAGES})</span></div>
      {hint && <p className="mb-1.5 text-xs text-slate-400">{hint}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {list.map((src, k) => (
          <div key={src + k} className="relative h-24 w-40 overflow-hidden rounded-lg border bg-slate-50">
            <SafeImg src={src} alt="" className="h-full w-full object-contain" />
            <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[10px] font-semibold text-white">{k === 0 ? '১ম (প্রধান)' : k + 1}</span>
            <button type="button" aria-label="ছবি সরান" title="সরান" onClick={() => remove(k)} className={`absolute right-1 top-1 ${tool}`}><X size={12} /></button>
            <div className="absolute bottom-1 right-1 flex gap-1">
              <button type="button" aria-label="আগে নিন" title="আগে নিন" disabled={k === 0} onClick={() => move(k, -1)} className={tool}><ChevronLeft size={12} /></button>
              <button type="button" aria-label="পরে নিন" title="পরে নিন" disabled={k === list.length - 1} onClick={() => move(k, 1)} className={tool}><ChevronRight size={12} /></button>
            </div>
          </div>
        ))}
        {!full && (
          <>
            <label className={box}><Upload size={16} />{busy ? `আপলোড ${busy}` : 'Upload'}
              <input type="file" accept="image/*" multiple className="hidden" onChange={pick} disabled={!!busy} />
            </label>
            <button type="button" onClick={() => setLib(true)} className={box}><Images size={16} />Library</button>
            <button type="button" onClick={() => setShowLink(!showLink)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-primary"><Link2 size={12} />লিংক দিয়ে</button>
          </>
        )}
      </div>
      {showLink && !full && (
        <div className="mt-2 flex gap-2">
          <input value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }} placeholder="https://... ছবির লিংক" className="input text-xs" />
          <button type="button" onClick={addLink} className="btn-outline shrink-0 px-3 py-1 text-xs">যোগ করুন</button>
        </div>
      )}
      {lib && <MediaPicker multi exclude={list} onClose={() => setLib(false)} onDone={(urls) => { add(urls); setLib(false); }} />}
    </div>
  );
}
