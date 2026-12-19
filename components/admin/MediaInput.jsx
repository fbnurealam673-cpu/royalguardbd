'use client';
import { useState } from 'react';
import { Upload, Images, X, Link2 } from 'lucide-react';
import { uploadFile } from '@/lib/clientUpload';
import SafeImg from '@/components/SafeImg';
import MediaPicker from './MediaPicker';
import Field from './Field';

// Image (or video) box for the page editor: upload from computer, pick from the Media Library, or paste a link
export default function MediaInput({ kind = 'image', label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [lib, setLib] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const v = value || '';

  if (kind === 'video') return <Field f={{ name: 'video', label, type: 'video', hint: 'ভিডিও আপলোড করুন (MP4/WEBM), অথবা লিংক পেস্ট করুন।' }} value={v} onChange={onChange} />;

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try { onChange(await uploadFile(file)); } catch (er) { alert(er.message); }
    setBusy(false);
  };
  const box = 'flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-slate-500 hover:border-primary hover:text-primary';

  return (
    <div>
      <div className="mb-1 text-xs font-semibold">{label}</div>
      <div className="flex flex-wrap items-center gap-2">
        {v && (
          <div className="relative h-24 w-40 overflow-hidden rounded-lg border bg-slate-50">
            <SafeImg src={v} alt="" className="h-full w-full object-contain" />
            <button type="button" aria-label="ছবি সরান" onClick={() => onChange('')} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X size={12} /></button>
          </div>
        )}
        <label className={box}><Upload size={16} />{busy ? 'আপলোড...' : v ? 'বদলান' : 'Upload'}
          <input type="file" accept="image/*" className="hidden" onChange={pick} disabled={busy} />
        </label>
        <button type="button" onClick={() => setLib(true)} className={box}><Images size={16} />Library</button>
        <button type="button" onClick={() => setShowLink(!showLink)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-primary"><Link2 size={12} />লিংক দিয়ে</button>
      </div>
      {showLink && <input value={v} onChange={(e) => onChange(e.target.value)} placeholder="https://... ছবির লিংক" className="input mt-2 text-xs" />}
      {lib && <MediaPicker onClose={() => setLib(false)} onDone={(urls) => { onChange(urls[0] || ''); setLib(false); }} />}
    </div>
  );
}
