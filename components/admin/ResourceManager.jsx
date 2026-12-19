'use client';
import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search, FolderPlus, FileUp, FileDown, FileText } from 'lucide-react';
import { RESOURCES } from '@/lib/resources';
import { imgs, tk, catTree, catOptions } from '@/lib/utils';
import Field from './Field';
import SafeImg from '@/components/SafeImg';
import ProductImport from './ProductImport';
import ApplicantFiles, { fileIds } from './ApplicantFiles';
import { toCSV, download, PRODUCT_COLUMNS } from '@/lib/csv';

const get = (o, path) => path.split('.').reduce((a, k) => (a ? a[k] : undefined), o);

export default function ResourceManager({ resource }) {
  const R = RESOURCES[resource];
  const isCat = resource === 'categories';
  const [rows, setRows] = useState(null);
  const [cats, setCats] = useState([]); // raw category rows (for dropdowns + filter)
  const [form, setForm] = useState(null); // null | {id?, ...values}
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [importing, setImporting] = useState(false);

  const load = async () => {
    const d = await (await fetch(`/api/admin/${resource}`)).json();
    setRows(Array.isArray(d) ? d : []);
    if (isCat) setCats(Array.isArray(d) ? d : []);
  };
  useEffect(() => {
    load();
    if (!isCat && R.fields.some((f) => f.optionsFrom === 'categories')) {
      fetch('/api/admin/categories').then((r) => r.json()).then((d) => setCats(Array.isArray(d) ? d : []));
    }
  }, [resource]);

  const blank = (extra = {}) => ({ ...Object.fromEntries(R.fields.map((f) => [f.name, f.default ?? (f.type === 'bool' ? false : '')])), ...extra });
  const save = async (e) => {
    e.preventDefault(); setErr('');
    const miss = R.fields.find((f) => f.required && f.type !== 'bool' && !String(form[f.name] ?? '').trim());
    if (miss) return setErr(`"${miss.label}" দিতে হবে।`);
    setBusy(true);
    const { id, ...body } = form;
    const r = await fetch(`/api/admin/${resource}${id ? '/' + id : ''}`, { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json(); setBusy(false);
    if (!r.ok) return setErr(d.error || 'Error');
    setForm(null); load();
  };
  const exportCsv = () => {
    const byId = Object.fromEntries(cats.map((c) => [c.id, c]));
    const pathOf = (id) => { const out = []; for (let c = byId[id]; c && out.length < 6; c = byId[c.parentId]) out.unshift(c.name); return out.join(' > '); };
    const val = {
      name: (r) => r.name, category: (r) => (r.categoryId ? pathOf(r.categoryId) : ''), price: (r) => r.price, old_price: (r) => r.oldPrice, brand: (r) => r.brand,
      options: (r) => r.options, images: (r) => String(r.images || '').split(',').filter(Boolean).join('|'), image_alt: (r) => r.imageAlt, description: (r) => r.description,
      stock: (r) => r.stock, focus_keyword: (r) => r.focusKeyword, secondary_keywords: (r) => r.secondaryKeywords, meta_title: (r) => r.metaTitle, meta_description: (r) => r.metaDescription,
      trending: (r) => (r.isTrending ? 'yes' : 'no'), featured: (r) => (r.isFeatured ? 'yes' : 'no'), active: (r) => (r.active ? 'yes' : 'no'), slug: (r) => r.slug,
    };
    const heads = PRODUCT_COLUMNS.map((c) => c[0]);
    download('products-export.csv', toCSV(heads, (rows || []).map((r) => heads.map((h) => val[h](r) ?? ''))));
  };
  const del = async (row) => {
    const kids = isCat && cats.some((c) => c.parentId === row.id);
    const msg = kids ? 'এই ক্যাটাগরির sub-category আছে। Delete করলে সেগুলো main ক্যাটাগরি হয়ে যাবে। Delete করবেন?' : 'Delete করবেন?';
    if (confirm(msg)) { await fetch(`/api/admin/${resource}/${row.id}`, { method: 'DELETE' }); load(); }
  };

  // search + (products) category filter, categories shown as a tree when not searching
  const view = useMemo(() => {
    if (!rows) return null;
    const needle = q.trim().toLowerCase();
    let list = rows;
    if (resource === 'products' && catFilter) list = list.filter((r) => String(r.categoryId) === catFilter);
    if (needle) {
      list = list.filter((r) => R.columns.some((c) => c.type !== 'image' && c.type !== 'bool' && String(get(r, c.key) ?? '').toLowerCase().includes(needle)) || String(r.slug || '').toLowerCase().includes(needle));
    } else if (isCat) list = catTree(list);
    return list;
  }, [rows, q, catFilter]);

  const catOpts = useMemo(() => catOptions(cats, isCat ? form?.id : null), [cats, form?.id]);
  const filterOpts = useMemo(() => catOptions(cats), [cats]);

  const cell = (row, c) => {
    const v = get(row, c.key);
    if (c.type === 'image') return <SafeImg src={imgs(v)[0]} alt="" className="h-10 w-10 rounded object-cover" />;
    if (c.type === 'money') return tk(v);
    if (c.type === 'date') return v ? new Date(v).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
    if (c.type === 'bool') return <span className={`rounded-full px-2 py-0.5 text-xs ${v ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{v ? 'Yes' : 'No'}</span>;
    if (c.type === 'catname') return <span style={{ paddingLeft: (row.depth || 0) * 20 }} className={row.depth ? 'text-slate-600' : 'font-medium'}>{row.depth ? '└ ' : ''}{v}</span>;
    return v ?? '—';
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">{R.label}{rows && <span className="ml-2 text-sm font-normal text-slate-400">({view?.length}{view?.length !== rows.length ? ` / ${rows.length}` : ''})</span>}</h1>
        <div className="flex flex-wrap gap-2">
          {resource === 'products' && (
            <>
              <button onClick={() => setImporting(true)} className="btn-outline px-3 py-2 text-sm"><FileUp size={16} /> Import CSV</button>
              <button onClick={exportCsv} disabled={!rows?.length} className="btn-outline px-3 py-2 text-sm disabled:opacity-40"><FileDown size={16} /> Export CSV</button>
            </>
          )}
          {!R.noAdd && <button onClick={() => setForm(blank())} className="btn-solid px-3 py-2 text-sm"><Plus size={16} /> Add new</button>}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative min-w-[14rem] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${R.label.toLowerCase()}...`} className="input pl-9 pr-9" />
          {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"><X size={16} /></button>}
        </div>
        {resource === 'products' && (
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input w-auto min-w-[11rem]">
            <option value="">All categories</option>
            {filterOpts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>{R.columns.map((c) => <th key={c.key} className="px-3 py-2 font-medium">{c.label}</th>)}<th className="px-3 py-2" /></tr>
          </thead>
          <tbody className="divide-y">
            {view === null && <tr><td className="p-6 text-center text-slate-400" colSpan={9}>Loading...</td></tr>}
            {view?.length === 0 && <tr><td className="p-6 text-center text-slate-400" colSpan={9}>{q || catFilter ? 'কিছু পাওয়া যায়নি।' : 'কিছু নেই — "Add new" চাপুন।'}</td></tr>}
            {view?.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/60">
                {R.columns.map((c) => <td key={c.key} className="px-3 py-2">{cell(row, c)}</td>)}
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {resource === 'inquiries' && fileIds(row.message)[0] && <a href={`/api/admin/cv/${fileIds(row.message)[0]}?view=1`} target="_blank" rel="noreferrer" title="CV দেখুন" aria-label="Open CV" className="mr-2 inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 align-middle text-xs font-semibold text-primary hover:bg-primary/20"><FileText size={14} /> CV</a>}
                  {isCat && <button aria-label="Add sub-category" title="Add sub-category" onClick={() => setForm(blank({ parentId: row.id }))} className="mr-2 text-emerald-600"><FolderPlus size={16} /></button>}
                  <button aria-label="Edit" onClick={() => setForm(Object.fromEntries([['id', row.id], ['slug', row.slug], ...R.fields.map((f) => [f.name, row[f.name] ?? f.default ?? (f.type === 'bool' ? false : '')])]))} className="mr-2 text-primary"><Pencil size={16} /></button>
                  <button aria-label="Delete" onClick={() => del(row)} className="text-red-500"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {importing && <ProductImport onClose={() => setImporting(false)} onDone={load} />}

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-8">
          <form onSubmit={save} className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{form.id ? 'Edit' : 'Add'} — {R.label}</h2>
              <button type="button" aria-label="Close" onClick={() => setForm(null)}><X /></button>
            </div>
            {resource === 'inquiries' && form.id && <ApplicantFiles mode="inquiry" ids={fileIds(form.message)} />}
            {R.fields.filter((f) => !f.showIf || f.showIf(form)).map((f) => (
              <Field key={f.name} f={f} form={form} resource={resource} value={form[f.name]} options={f.optionsFrom ? catOpts : f.options} onChange={(v) => setForm({ ...form, [f.name]: v })} />
            ))}
            {err && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn-outline px-4 py-2 text-sm">Cancel</button>
              <button disabled={busy} className="btn-solid px-5 py-2 text-sm disabled:opacity-60">{busy ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
