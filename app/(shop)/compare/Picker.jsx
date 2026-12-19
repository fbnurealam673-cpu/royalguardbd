'use client';
import { useState } from 'react';

export default function Picker({ all, initial }) {
  const [ids, setIds] = useState([0, 1, 2].map((i) => String(initial[i] || '')));
  const first = all.find((p) => String(p.id) === ids[0]);
  const ready = ids.filter(Boolean).length >= 2;
  const pick = (i, v) => setIds((a) => (i === 0 ? [v, '', ''] : a.map((x, k) => (k === i ? v : x))));
  return (
    <form action="/compare">
      <div className="grid gap-4 md:grid-cols-3">
        {ids.map((v, i) => (
          <label key={i} className={`rounded-xl border border-dashed bg-white p-6 text-center text-sm font-semibold ${i && !first ? 'opacity-50' : ''}`}>
            <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-xl text-primary">+</span>
            <select value={v} disabled={i > 0 && !first} onChange={(e) => pick(i, e.target.value)} className="input">
              <option value="">{i === 2 ? 'Choose Product (optional)' : 'Choose Product'}</option>
              {all.filter((p) => i === 0 || (p.categoryId === first?.categoryId && !ids.some((x, k) => k !== i && x === String(p.id)))).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <input type="hidden" name="ids" value={ids.filter(Boolean).join(',')} />
      <button disabled={!ready} className="btn-solid mt-5 rounded-full px-7 py-3 text-sm disabled:opacity-50">{ready ? 'Compare Now' : 'Select Two Products'}</button>
    </form>
  );
}
