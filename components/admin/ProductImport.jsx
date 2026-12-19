'use client';
import { useState } from 'react';
import { X, Upload, Download, FileSpreadsheet } from 'lucide-react';
import { readProducts, toCSV, download, SAMPLE } from '@/lib/csv';

const BATCH = 20;

export default function ProductImport({ onClose, onDone }) {
  const [data, setData] = useState(null); // { rows, unknown, missing, name }
  const [mode, setMode] = useState('skip');
  const [create, setCreate] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [err, setErr] = useState('');

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErr(''); setResults(null);
    if (file.size > 5 * 1024 * 1024) return setErr('ফাইল ৫ MB এর বেশি। ভাগ করে আপলোড করুন।');
    const parsed = readProducts(await file.text());
    if (parsed.missing.length) return setErr(`CSV-তে এই কলাম দরকার: ${parsed.missing.join(', ')}। Sample CSV দেখুন।`);
    if (!parsed.rows.length) return setErr('কোনো প্রোডাক্ট সারি পাওয়া যায়নি।');
    if (parsed.rows.length > 2000) return setErr('একবারে সর্বোচ্চ ২০০০ প্রোডাক্ট।');
    setData({ ...parsed, name: file.name });
  }

  async function run() {
    setBusy(true); setErr(''); setProgress(0);
    const all = [];
    try {
      for (let i = 0; i < data.rows.length; i += BATCH) {
        const r = await fetch('/api/admin/products-import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rows: data.rows.slice(i, i + BATCH), mode, createCategories: create }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || `Server error (${r.status})`);
        all.push(...d.results);
        setProgress(Math.min(data.rows.length, i + BATCH));
      }
    } catch (e) {
      setErr('ইম্পোর্ট মাঝপথে থেমে গেছে: ' + e.message + ' — যেগুলো হয়ে গেছে সেগুলো সেভ আছে।');
    }
    setResults(all); setBusy(false); onDone();
  }

  const count = (s) => results?.filter((x) => x.status === s).length || 0;
  const bad = results?.filter((x) => x.status === 'error') || [];
  const th = 'px-2 py-1 text-left font-medium';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-8">
      <div className="w-full max-w-3xl space-y-4 rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><FileSpreadsheet size={18} /> Products — CSV Import</h2>
          <button type="button" aria-label="Close" onClick={onClose}><X /></button>
        </div>

        {!results && (
          <>
            <div className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              <p><b>১.</b> নিচের Sample CSV ডাউনলোড করে Excel / Google Sheets-এ খুলুন, প্রোডাক্ট লিখুন।</p>
              <p><b>২.</b> সেভ করুন <b>CSV UTF-8</b> হিসেবে (না হলে বাংলা লেখা ভেঙে যাবে)।</p>
              <p><b>৩.</b> শুধু <b>name</b> আর <b>price</b> বাধ্যতামূলক। category লিখুন নাম দিয়ে, ভেতরের ক্যাটাগরি হলে <code>Parent &gt; Child</code>। একাধিক ছবি দিলে <code>|</code> দিয়ে আলাদা করুন।</p>
              <p><b>৪.</b> Admin থেকে Export করা CSV এডিট করে আবার Import করলে (Update মোডে) দাম/স্টক একসাথে বদলানো যায়।</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => download('products-sample.csv', toCSV(SAMPLE.headers, SAMPLE.rows))} className="btn-outline px-3 py-2 text-sm"><Download size={15} /> Sample CSV</button>
              <label className="btn-solid cursor-pointer px-3 py-2 text-sm"><Upload size={15} /> CSV ফাইল বাছুন<input type="file" accept=".csv,.txt,text/csv" className="hidden" onChange={pick} /></label>
            </div>
          </>
        )}

        {err && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{err}</p>}

        {data && !results && (
          <>
            <div className="text-sm text-slate-700"><b>{data.name}</b> — {data.rows.length}টি প্রোডাক্ট পাওয়া গেছে{data.unknown.length > 0 && <span className="text-amber-600"> · চেনা যায়নি (বাদ যাবে): {data.unknown.join(', ')}</span>}</div>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500"><tr><th className={th}>#</th><th className={th}>Name</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th></tr></thead>
                <tbody className="divide-y">
                  {data.rows.slice(0, 5).map((r) => <tr key={r._line}><td className="px-2 py-1">{r._line}</td><td className="px-2 py-1">{r.name || <span className="text-red-500">—</span>}</td><td className="px-2 py-1">{r.category || '—'}</td><td className="px-2 py-1">{r.price || <span className="text-red-500">—</span>}</td><td className="px-2 py-1">{r.stock || '—'}</td></tr>)}
                </tbody>
              </table>
              {data.rows.length > 5 && <div className="border-t bg-slate-50 px-2 py-1 text-xs text-slate-400">... আরও {data.rows.length - 5}টি</div>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">আগে থেকে থাকা প্রোডাক্ট হলে
                <select value={mode} onChange={(e) => setMode(e.target.value)} className="input mt-1">
                  <option value="skip">বাদ দাও (Skip)</option>
                  <option value="update">আপডেট করো (খালি ঘর বদলাবে না)</option>
                </select>
              </label>
              <label className="flex items-center gap-2 pt-5 text-sm"><input type="checkbox" checked={create} onChange={(e) => setCreate(e.target.checked)} className="h-4 w-4" /> না থাকলে নতুন ক্যাটাগরি বানাও</label>
            </div>
            <p className="text-xs text-slate-400">মিলানোর নিয়ম: slug কলাম থাকলে slug দিয়ে, না থাকলে হুবহু একই নাম দিয়ে।</p>
            <div className="flex items-center justify-end gap-3">
              {busy && <span className="text-sm text-slate-500">{progress} / {data.rows.length}</span>}
              <button type="button" onClick={() => setData(null)} disabled={busy} className="btn-outline px-4 py-2 text-sm">অন্য ফাইল</button>
              <button type="button" onClick={run} disabled={busy} className="btn-solid px-5 py-2 text-sm disabled:opacity-60">{busy ? 'Importing...' : `${data.rows.length}টি Import করুন`}</button>
            </div>
          </>
        )}

        {results && (
          <>
            <div className="grid grid-cols-2 gap-2 text-center text-sm sm:grid-cols-4">
              {[['created', 'নতুন', 'bg-green-50 text-green-700'], ['updated', 'আপডেট', 'bg-blue-50 text-blue-700'], ['skipped', 'বাদ', 'bg-slate-100 text-slate-600'], ['error', 'ভুল', 'bg-red-50 text-red-700']].map(([k, l, c]) => (
                <div key={k} className={`rounded-lg p-2 ${c}`}><div className="text-xl font-bold">{count(k)}</div>{l}</div>
              ))}
            </div>
            {bad.length > 0 && (
              <div className="max-h-52 overflow-y-auto rounded-lg border border-red-100 bg-red-50/50 p-2 text-xs text-red-700">
                {bad.map((b) => <div key={b.line}>সারি {b.line} ({b.name}): {b.message}</div>)}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setResults(null); setData(null); }} className="btn-outline px-4 py-2 text-sm">আরেকটা ফাইল</button>
              <button type="button" onClick={onClose} className="btn-solid px-5 py-2 text-sm">বন্ধ করুন</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
