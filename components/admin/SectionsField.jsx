'use client';
import Field from './Field';
const FIELDS = [
  { name: 'layout', label: 'Layout', type: 'select', options: [{ value: 'text', label: 'Text' }, { value: 'split', label: 'Image + Text' }, { value: 'banner', label: 'Full image' }] },
  { name: 'heading', label: 'Heading', type: 'text' }, { name: 'text', label: 'Text', type: 'textarea' },
  { name: 'image', label: 'Image', type: 'image' }, { name: 'alt', label: 'Image alt text', type: 'text' },
  { name: 'button', label: 'Button text', type: 'text' }, { name: 'link', label: 'Button link', type: 'text' },
  { name: 'bg', label: 'Background color', type: 'color' }, { name: 'color', label: 'Text color', type: 'color' },
];
export default function SectionsField({ value, onChange }) {
  let list = [];
  try { list = JSON.parse(value || '[]'); } catch {}
  if (!Array.isArray(list)) return <a className="text-primary underline" href="/admin/content">Page design edit theke change korun</a>;
  const save = (next) => onChange(JSON.stringify(next));
  const move = (i, d) => { const n = [...list]; [n[i], n[i + d]] = [n[i + d], n[i]]; save(n); };
  return (
    <div className="space-y-3">
      {list.map((s, i) => (
        <details key={s.id} className="rounded-lg border p-3">
          <summary className="cursor-pointer font-medium">{i + 1}. {s.heading || 'Section'}</summary>
          <div className="my-2 flex gap-3 text-sm">
            <button type="button" disabled={!i} onClick={() => move(i, -1)}>Up</button>
            <button type="button" disabled={i === list.length - 1} onClick={() => move(i, 1)}>Down</button>
            <button type="button" className="text-red-600" onClick={() => save(list.filter((x) => x.id !== s.id))}>Delete</button>
          </div>
          <div className="space-y-2">
            {FIELDS.map((f) => <Field key={f.name} f={f} value={s[f.name] || ''} options={f.options} onChange={(v) => save(list.map((x) => (x.id === s.id ? { ...x, [f.name]: v } : x)))} />)}
          </div>
        </details>
      ))}
      <button type="button" className="btn-outline px-3 py-2 text-sm" onClick={() => save([...list, { id: Date.now(), layout: 'text' }])}>+ Add section</button>
    </div>
  );
}
