'use client';
import { useEffect, useState } from 'react';
import { Youtube, RefreshCw, Trash2, CheckCircle2 } from 'lucide-react';

// Client stories → connect a YouTube channel; its newest videos show on the site by themselves
export default function YoutubeChannel() {
  const [d, setD] = useState(null);
  const [f, setF] = useState({ channel: '', count: 12, noShorts: true });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ ok: '', err: '' });

  const load = async () => {
    const r = await fetch('/api/admin/youtube');
    const x = await r.json().catch(() => ({}));
    setD(x);
    setF({ channel: x.channel || '', count: x.count || 12, noShorts: x.noShorts !== false });
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg({ ok: '', err: '' });
    const r = await fetch('/api/admin/youtube', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    const x = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg({ ok: '', err: x.error || 'সেভ হয়নি' });
    setD(x);
    setMsg({ ok: x.videos?.length ? `চ্যানেল যুক্ত হয়েছে — ${x.videos.length}টি ভিডিও সাইটে দেখাবে।` : 'চ্যানেল যুক্ত হয়েছে, কিন্তু এখনো কোনো ভিডিও পাওয়া যায়নি।', err: '' });
  };
  const remove = async () => {
    if (!confirm('চ্যানেল সরিয়ে দেবেন? হাতে যোগ করা ভিডিওগুলো থাকবে।')) return;
    await fetch('/api/admin/youtube', { method: 'DELETE' });
    setMsg({ ok: 'চ্যানেল সরানো হয়েছে।', err: '' });
    load();
  };

  return (
    <div className="mb-6 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-1 flex items-center gap-2 font-semibold text-slate-900"><Youtube size={20} className="text-red-600" /> YouTube চ্যানেল (অটো ভিডিও)</div>
      <p className="mb-4 text-sm text-slate-500">চ্যানেলের লিংক দিন — চ্যানেলে নতুন ভিডিও পোস্ট করলে সেটা নিজে থেকেই ওয়েবসাইটের Client Stories-এ চলে আসবে (৩০ মিনিটের মধ্যে)। নিচে হাতে যোগ করা ভিডিওগুলো আগে দেখাবে, তারপর চ্যানেলের নতুন ভিডিও।</p>
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <label className="block text-sm font-medium text-slate-700">চ্যানেলের লিংক
          <input value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value })} placeholder="https://www.youtube.com/@your-channel" className="input mt-1" />
        </label>
        <label className="block text-sm font-medium text-slate-700">কয়টা ভিডিও
          <select value={f.count} onChange={(e) => setF({ ...f, count: Number(e.target.value) })} className="input mt-1 w-28">
            {[3, 4, 6, 8, 10, 12, 15].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <button disabled={busy || !f.channel.trim()} className="btn-solid px-4 py-2 text-sm disabled:opacity-50">{busy ? <RefreshCw size={16} className="animate-spin" /> : null}{busy ? 'খুঁজছি...' : 'সেভ করুন'}</button>
        <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-3">
          <input type="checkbox" checked={f.noShorts} onChange={(e) => setF({ ...f, noShorts: e.target.checked })} className="h-4 w-4" /> Shorts ভিডিও বাদ দিন
        </label>
      </form>
      {msg.err && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-600">{msg.err}</p>}
      {msg.ok && <p className="mt-3 flex items-center gap-1.5 rounded bg-green-50 p-2 text-sm text-green-700"><CheckCircle2 size={16} />{msg.ok}</p>}
      {d?.channelId && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-500">চ্যানেল থেকে সাইটে যা দেখাচ্ছে ({d.videos?.length || 0}টি):</span>
            <button type="button" onClick={remove} className="flex items-center gap-1 text-red-500"><Trash2 size={14} /> চ্যানেল সরান</button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {(d.videos || []).map((v) => (
              <a key={v.id} href={`https://youtu.be/${v.id}`} target="_blank" rel="noopener noreferrer" className="w-40 shrink-0">
                <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" className="aspect-video w-full rounded-lg object-cover" />
                <span className="mt-1 line-clamp-2 block text-xs text-slate-600">{v.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
