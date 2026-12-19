'use client';
import { useEffect, useState } from 'react';
import D from '@/lib/content.json';
import MediaInput from '@/components/admin/MediaInput';

const MEDIA = { image: ['image', 'ছবি'], video: ['video', 'ভিডিও'] };

export default function Content() {
  const [slug, setSlug] = useState('home');
  const [blocks, setBlocks] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { setBlocks(null); setMsg(''); fetch('/api/admin/content?slug=' + slug).then((r) => r.json()).then((d) => setBlocks(d.blocks)).catch(() => setMsg('Load hoyni')); }, [slug]);
  const edit = (fn) => { const c = structuredClone(blocks); fn(c); setBlocks(c); };
  const field = (obj, key, set) => MEDIA[key] ? <MediaInput key={key} kind={MEDIA[key][0]} label={MEDIA[key][1]} value={obj[key]} onChange={set} /> : (
    <label key={key} className="block text-xs font-semibold">{key}
      <textarea rows={key === 'text' ? 4 : 1} className="input" value={obj[key]} onChange={(e) => set(e.target.value)} />
    </label>);
  async function save() {
    const r = await fetch('/api/admin/content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, blocks }) });
    setMsg(r.ok ? 'Saved' : 'Save hoyni');
  }
  return (
    <div className="max-w-3xl space-y-4">
      <select className="input" value={slug} onChange={(e) => setSlug(e.target.value)}>{Object.keys(D).map((s) => <option key={s}>{s}</option>)}</select>
      {blocks?.map((b, i) => (
        <div key={i} className="space-y-2 rounded-lg border bg-white p-4">
          <b>{b.type}</b>
          {Object.keys(b).filter((k) => !['type', 'items', 'id'].includes(k)).map((k) => field(b, k, (v) => edit((c) => { c[i][k] = v; })))}
          {b.items?.map((it, n) => (
            <div key={n} className="space-y-1 border-l-4 pl-3">
              {['title', 'text', 'link', 'image'].map((k) => field({ [k]: it[k] || '' }, k, (v) => edit((c) => { c[i].items[n][k] = v; })))}
              <button className="text-xs text-red-600" onClick={() => edit((c) => c[i].items.splice(n, 1))}>Remove</button>
            </div>))}
          {b.items && <button className="btn-outline px-3 py-1 text-xs" onClick={() => edit((c) => c[i].items.push({ title: '', text: '' }))}>+ Add card</button>}
        </div>))}
      {blocks && <button className="btn-solid px-5 py-2" onClick={save}>Save</button>} <span>{msg}</span>
    </div>);
}
