'use client';
import { useState } from 'react';
import { X } from 'lucide-react';
import MediaLibrary from './MediaLibrary';

// modal: choose existing images from the library (or upload new ones, which land in the library too)
export default function MediaPicker({ multi, exclude = [], onDone, onClose }) {
  const [sel, setSel] = useState([]);
  const toggle = (url, force) => setSel((s) => {
    if (exclude.includes(url)) return s;
    if (!multi) return [url];
    if (force) return s.includes(url) ? s : [...s, url];
    return s.includes(url) ? s.filter((x) => x !== url) : [...s, url];
  });
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 sm:items-center sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-t-2xl bg-white sm:rounded-2xl">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h3 className="font-semibold">ছবি বাছাই করুন {multi && sel.length > 0 && <span className="ml-1 text-sm font-normal text-primary">({sel.length}টি সিলেক্টেড)</span>}</h3>
          <button type="button" aria-label="Close" onClick={onClose}><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4"><MediaLibrary mode="pick" multi={multi} selected={sel} onToggle={toggle} /></div>
        <div className="flex justify-end gap-2 border-t px-5 py-3">
          <button type="button" onClick={onClose} className="btn-outline px-4 py-2 text-sm">Cancel</button>
          <button type="button" disabled={!sel.length} onClick={() => onDone(sel)} className="btn-solid px-5 py-2 text-sm disabled:opacity-50">{multi ? 'যোগ করুন' : 'এই ছবি ব্যবহার করুন'}</button>
        </div>
      </div>
    </div>
  );
}
