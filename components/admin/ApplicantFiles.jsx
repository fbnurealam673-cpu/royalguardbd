'use client';
import { useEffect, useState } from 'react';
import { FileText, Download, Eye, Trash2, Loader2, Inbox, Search, X } from 'lucide-react';
import { fmtSize } from '@/lib/media';

// Private files sent with job applications (CV + extra file).
// mode "manage": Media Library → Applicant files (all files, search, delete)
// mode "inquiry": inside an inquiry's edit box — only the files that inquiry links to
const VIEWABLE = ['application/pdf', 'image/jpeg', 'image/png'];
const isImg = (m) => m?.startsWith('image/');
const kindLabel = (it) => (it.kind === 'cv' ? 'CV' : it.kind === 'extra' ? (isImg(it.mime) ? 'Photo' : 'Extra file') : 'File');
const typeLabel = (m) => (m === 'application/pdf' ? 'PDF' : isImg(m) ? m.split('/')[1].toUpperCase().replace('JPEG', 'JPG') : 'DOCX');
const date = (d) => (d ? new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '');

// pull the file ids out of an inquiry message ("CV: /api/admin/cv/<id>")
export const fileIds = (text) => [...String(text || '').matchAll(/\/api\/admin\/cv\/([0-9a-f-]{36})/gi)].map((m) => m[1]);

function Card({ it, compact, onDelete }) {
  const view = it.url + '?view=1';
  const canView = VIEWABLE.includes(it.mime);
  return (
    <div className="flex overflow-hidden rounded-xl border bg-white">
      <a href={canView ? view : it.url} target={canView ? '_blank' : undefined} rel="noreferrer" className={`flex shrink-0 items-center justify-center bg-slate-50 ${compact ? 'h-20 w-20' : 'h-24 w-24'}`} title={canView ? 'Open' : 'Download'}>
        {isImg(it.mime)
          ? <img src={view} alt={it.name} className="h-full w-full object-cover" loading="lazy" />
          : <span className="flex flex-col items-center gap-1 text-primary"><FileText size={compact ? 24 : 28} /><span className="text-[10px] font-semibold">{typeLabel(it.mime)}</span></span>}
      </a>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 p-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{kindLabel(it)}</span>
            <span className="truncate text-xs text-slate-400">{typeLabel(it.mime)} · {fmtSize(it.size)}</span>
          </div>
          <p className="mt-1 truncate text-sm font-medium text-slate-800" title={it.name}>{it.name}</p>
          {!compact && <p className="truncate text-xs text-slate-500">{[it.applicant, it.job].filter(Boolean).join(' — ') || '—'}{it.createdAt ? ' · ' + date(it.createdAt) : ''}</p>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {canView && <a href={view} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"><Eye size={13} /> দেখুন</a>}
          <a href={it.url} className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-xs text-white hover:opacity-90"><Download size={13} /> Download</a>
          {onDelete && <button type="button" onClick={() => onDelete(it)} className="ml-auto rounded p-1 text-red-500 hover:bg-red-50" aria-label="Delete" title="Delete"><Trash2 size={14} /></button>}
        </div>
      </div>
    </div>
  );
}

export default function ApplicantFiles({ mode = 'manage', ids }) {
  const inquiry = mode === 'inquiry';
  const key = (ids || []).join(',');
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');

  async function load(p = 1, append = false) {
    if (inquiry && !key) { setItems([]); return; }
    const r = await fetch(inquiry ? `/api/admin/cv?ids=${key}` : `/api/admin/cv?page=${p}`);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(d.error || 'লোড হয়নি'); setItems((x) => x || []); return; }
    setErr(''); setPage(p); setMore(d.more);
    setItems((old) => (append && old ? [...old, ...d.items] : d.items));
  }
  useEffect(() => { load(1); }, [key]);

  async function del(it) {
    if (!confirm(`"${it.name}" ফাইলটি Delete করবেন? আর ফেরত আনা যাবে না।`)) return;
    const r = await fetch('/api/admin/cv/' + it.id, { method: 'DELETE' });
    if (r.ok) setItems((x) => x.filter((i) => i.id !== it.id));
  }

  if (inquiry) {
    if (!key) return null;
    return (
      <div>
        <p className="mb-1.5 text-sm font-medium text-slate-700">Attached files (CV / photo)</p>
        {err && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{err}</p>}
        {items === null && <p className="flex items-center gap-1 text-sm text-slate-400"><Loader2 size={14} className="animate-spin" /> Loading...</p>}
        {items?.length === 0 && !err && <p className="text-sm text-slate-400">ফাইলটি আর নেই (Delete করা হয়েছে)।</p>}
        <div className="grid gap-2 sm:grid-cols-2">{items?.map((it) => <Card key={it.id} it={it} compact />)}</div>
      </div>
    );
  }

  const needle = q.trim().toLowerCase();
  const view = needle ? items?.filter((it) => [it.name, it.applicant, it.job].some((x) => String(x || '').toLowerCase().includes(needle))) : items;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম, পদ বা ফাইলের নাম দিয়ে খুঁজুন..." className="input pl-9 pr-9" />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"><X size={15} /></button>}
        </div>
        <span className="text-xs text-slate-500">Career পেজ থেকে আসা CV আর ছবি এখানে জমা থাকে। এগুলো প্রাইভেট — শুধু admin দেখতে ও Download করতে পারে।</span>
      </div>
      {err && <p className="mb-3 rounded-lg bg-red-50 p-2 text-sm text-red-600">{err}</p>}
      {items === null && <p className="p-8 text-center text-sm text-slate-400">Loading...</p>}
      {view?.length === 0 && !err && <div className="flex flex-col items-center gap-2 p-10 text-sm text-slate-400"><Inbox size={28} /> {needle ? 'কিছু পাওয়া যায়নি।' : 'এখনো কোনো আবেদন ফাইল আসেনি।'}</div>}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{view?.map((it) => <Card key={it.id} it={it} onDelete={del} />)}</div>
      {more && !needle && <div className="mt-4 text-center"><button type="button" onClick={() => load(page + 1, true)} className="btn-outline px-5 py-2 text-sm">আরও দেখুন</button></div>}
    </div>
  );
}
