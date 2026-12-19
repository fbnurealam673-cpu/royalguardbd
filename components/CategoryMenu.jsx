'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronRight, ChevronDown, Lock, Hotel, Plug, Video, Lightbulb, Radio, Bot, Fan, Trash2, Heart, Smartphone, Zap, Tag } from 'lucide-react';

// small icon per top-level category (matched on the name, so it keeps working when categories are renamed)
const ICONS = [[/hotel/i, Hotel], [/lock/i, Lock], [/switch|plug/i, Plug], [/camera|cctv/i, Video], [/light/i, Lightbulb], [/hub|voice|assistant/i, Radio], [/robot|clean/i, Bot], [/fan/i, Fan], [/trash|bin/i, Trash2], [/health/i, Heart], [/gadget/i, Smartphone], [/energy|solar|power/i, Zap], [/device|accessor/i, Plug]];
const iconFor = (name) => (ICONS.find(([re]) => re.test(name)) || [null, Tag])[1];

const kids = (all, id) => all.filter((c) => c.parentId === id);

// Desktop: hover a row and its sub categories open in the next column
export function MegaMenu({ all, roots }) {
  const [path, setPath] = useState([]);
  const cols = [roots];
  path.forEach((id) => { const k = kids(all, id); if (k.length) cols.push(k); });
  return (
    <div className="mt-1 flex w-max divide-x divide-slate-100 overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-slate-100">
      {cols.map((list, level) => (
        <ul key={level} className="max-h-[min(40rem,calc(100vh-10rem))] w-52 overflow-y-auto whitespace-normal">
          {list.map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}`} onMouseEnter={() => setPath([...path.slice(0, level), c.id])} onFocus={() => setPath([...path.slice(0, level), c.id])}
                className={`flex items-center justify-between gap-2 px-4 py-2 text-sm leading-5 text-slate-600 ${path[level] === c.id ? 'bg-slate-50 text-primary' : ''}`}>
                {c.name}{kids(all, c.id).length > 0 && <ChevronRight size={14} className="shrink-0 text-slate-400" />}
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

// Mobile drawer: tap the arrow to open sub categories
export function MobileTree({ all, list, depth = 0, icons = false }) {
  const [open, setOpen] = useState(null);
  return list.map((c) => {
    const k = kids(all, c.id);
    return (
      <div key={c.slug}>
        <div className="flex items-center justify-between border-b border-slate-100" style={{ paddingLeft: depth * 16 }}>
          <Link href={`/category/${c.slug}`} className="flex flex-1 items-center gap-3 px-2 py-3 text-sm">{icons && depth === 0 && (() => { const I = iconFor(c.name); return <I size={16} className="shrink-0 text-slate-500" />; })()}{c.name}</Link>
          {k.length > 0 && (
            <button aria-label={c.name} aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)} className="p-3">
              {open === c.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
          )}
        </div>
        {open === c.id && depth < 3 && <MobileTree all={all} list={k} depth={depth + 1} icons={icons} />}
      </div>
    );
  });
}
