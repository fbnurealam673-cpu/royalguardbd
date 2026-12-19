'use client';
import { useEffect, useRef, useState } from 'react';
import { Upload, Trash2, Copy, Check, Loader2, ImageOff } from 'lucide-react';
import { uploadFile } from '@/lib/clientUpload';
import { fmtSize } from '@/lib/media';
import SafeImg from '@/components/SafeImg';

// mode "manage": full library page (upload, copy link, delete)
// mode "pick":   inside the picker modal — click images to select them
export default function MediaLibrary({ mode = 'manage', multi = false, selected = [], onToggle }) {
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(0);
  const [copied, setCopied] = useState('');
  const [drag, setDrag] = useState(false);
  const input = useRef(null);

  async function load(p = 1, append = false) {
    const r = await fetch(`/api/admin/media?page=${p}&type=image`);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(d.error || 'লোড হয়নি'); setItems((x) => x || []); return; }
    setErr(''); setPage(p); setMore(d.more);
    setItems((old) => (append && old ? [...old, ...d.items] : d.items));
  }
  useEffect(() => { load(1); }, []);

  async function upload(files) {
    files = Array.from(files || []).filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif|svg)$/i.test(f.name));
    if (!files.length) return;
    setErr(''); setBusy(files.length);
    const errors = [];
    for (const f of files) {
      try { const url = await uploadFile(f); if (mode === 'pick' && onToggle) onToggle(url, true); }
      catch (e) { errors.push(`${f.name}: ${e.message}`); }
      setBusy((n) => n - 1);
    }
    if (errors.length) setErr(errors.join(' | '));
    load(1);
  }

  async function del(it) {
    let r = await fetch('/api/admin/media/' + it.id, { method: 'DELETE' });
    if (r.status === 409) {
      const d = await r.json();
      const u = d.usage;
      const where = [u.products && `${u.products}টি প্রোডাক্ট`, u.categories && `${u.categories}টি ক্যাটাগরি`, u.banners && `${u.banners}টি ব্যানার`, u.reels && `${u.reels}টি রিল`].filter(Boolean).join(', ');
      if (!confirm(`এই ছবি এখন ${where}-এ ব্যবহার হচ্ছে। Delete করলে সেখানে ছবি দেখাবে না। তবু Delete করবেন?`)) return;
      r = await fetch('/api/admin/media/' + it.id + '?force=1', { method: 'DELETE' });
    } else if (!confirm('ছবিটি Delete করবেন?')) return;
    if (r.ok) setItems((x) => x.filter((i) => i.id !== it.id));
  }
  const copy = async (it) => {
    try { await navigator.clipboard.writeText(location.origin + it.url); setCopied(it.id); setTimeout(() => setCopied(''), 1500); } catch {}
  };

  const isSel = (u) => selected.includes(u);
  return (
    <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}>
      <div className={`mb-3 flex flex-wrap items-center gap-3 rounded-xl border-2 border-dashed p-3 transition ${drag ? 'border-primary bg-primary/5' : 'border-slate-200 bg-slate-50'}`}>
        <button type="button" onClick={() => input.current?.click()} className="btn-solid px-4 py-2 text-sm"><Upload size={15} /> ছবি আপলোড</button>
        <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
        <span className="text-xs text-slate-500">একসাথে অনেক ছবি সিলেক্ট করুন, বা এখানে টেনে ছেড়ে দিন। সব ছবি এই লাইব্রেরিতে জমা হবে।</span>
        {busy > 0 && <span className="flex items-center gap-1 text-sm text-primary"><Loader2 size={14} className="animate-spin" /> আপলোড হচ্ছে ({busy})</span>}
      </div>
      {err && <p className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-600">{err}</p>}
      {items === null && <p className="p-8 text-center text-sm text-slate-400">Loading...</p>}
      {items?.length === 0 && !err && <div className="flex flex-col items-center gap-2 p-10 text-sm text-slate-400"><ImageOff size={28} /> লাইব্রেরি খালি — প্রথম ছবি আপলোড করুন।</div>}
      <div className={`grid gap-3 ${mode === 'pick' ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6'}`}>
        {items?.map((it) => {
          const on = isSel(it.url);
          return (
            <div key={it.id} className={`group relative overflow-hidden rounded-xl border bg-white ${on ? 'ring-2 ring-primary' : ''}`}>
              <button type="button" disabled={mode !== 'pick'} onClick={() => onToggle?.(it.url)} className="relative block aspect-square w-full bg-slate-50">
                <SafeImg src={it.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                {on && <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow"><Check size={14} /></span>}
              </button>
              {mode === 'manage' ? (
                <div className="flex items-center justify-between gap-1 p-2">
                  <span className="text-[11px] text-slate-400">{fmtSize(it.size)}</span>
                  <span className="flex gap-1">
                    <button type="button" aria-label="Copy link" title="লিংক কপি" onClick={() => copy(it)} className="rounded p-1.5 text-slate-500 hover:bg-slate-100">{copied === it.id ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}</button>
                    <button type="button" aria-label="Delete" title="Delete" onClick={() => del(it)} className="rounded p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
                  </span>
                </div>
              ) : <div className="px-2 py-1 text-[10px] text-slate-400">{fmtSize(it.size)}</div>}
            </div>
          );
        })}
      </div>
      {more && <div className="mt-4 text-center"><button type="button" onClick={() => load(page + 1, true)} className="btn-outline px-5 py-2 text-sm">আরও দেখুন</button></div>}
    </div>
  );
}
