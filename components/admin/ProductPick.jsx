'use client';
import { useEffect, useState } from 'react';
export default function ProductPick({ value, onChange }) {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { fetch('/api/admin/products').then((r) => r.json()).then((d) => setList(Array.isArray(d) ? d : [])); }, []);
  const picked = String(value || '').split(',').filter(Boolean);
  const toggle = (id) => onChange((picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]).join(','));
  return (
    <div className="space-y-2">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search product" className="input" />
      <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border p-2 text-sm">
        {list.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).map((p) => (
          <label key={p.id} className="flex gap-2"><input type="checkbox" checked={picked.includes(String(p.id))} onChange={() => toggle(String(p.id))} />{p.name}</label>
        ))}
      </div>
      <p className="text-xs text-slate-500">{picked.length} selected</p>
    </div>
  );
}
