'use client';
import { useState } from 'react';

// must match MAX in app/api/apply/route.js (Vercel refuses bodies over 4.5 MB)
const MAX = 4 * 1024 * 1024;

export default function ApplyForm({ slug, title, questions }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const size = (n) => form.elements[n]?.files?.[0]?.size || 0;
    if (size('cv') + size('extra') > MAX) return setMsg('CV and extra file together must be under 4 MB. Please send a smaller file.');
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/apply', { method: 'POST', body: new FormData(form) });
      const d = await r.json().catch(() => ({}));
      setMsg(r.ok ? 'Application sent. We will contact you.' : r.status === 413 ? 'Files are too large. CV and extra file together must be under 4 MB.' : d.error || 'Could not send. Please try again.');
      if (r.ok) form.reset();
    } catch { setMsg('Could not send. Check your connection and try again.'); }
    setBusy(false);
  }
  // called as a function so typed values survive re-renders
  const field = (label, el, wide) => <label key={label} className={`block text-sm font-medium ${wide ? 'sm:col-span-2' : ''}`}>{label}<span className="mt-1 block">{el}</span></label>;
  return (
    <form onSubmit={send} className="grid gap-4 rounded-2xl border bg-white p-5 sm:grid-cols-2 md:p-8">
      <input type="hidden" name="slug" value={slug} />
      {field('Full name *', <input name="name" required className="input" />)}
      {field('Email *', <input name="email" type="email" required className="input" />)}
      {field('Mobile number *', <input name="phone" type="tel" required placeholder="01XXXXXXXXX" className="input" />)}
      {field('Area you live in *', <input name="area" required className="input" />)}
      {questions.map((q, i) => q.type === 'multi' ? (
        <fieldset key={i} className="text-sm sm:col-span-2"><legend className="font-medium">{q.label}</legend>
          <div className="mt-1 flex flex-wrap gap-2">{q.opts.map((o) => <label key={o} className="flex items-center gap-2 rounded-full border px-3 py-2"><input type="checkbox" name={`q${i}`} value={o} />{o}</label>)}</div>
        </fieldset>
      ) : field(`${q.label} *`, q.type === 'select'
        ? <select name={`q${i}`} required className="input"><option value="">Select...</option>{q.opts.map((o) => <option key={o}>{o}</option>)}</select>
        : <input name={`q${i}`} type={q.type} required className="input" />))}
      {field('Portfolio links * (https://, up to 3)', <textarea name="links" required rows={3} className="input" />, true)}
      {field('CV * (PDF or DOCX, max 4 MB)', <input name="cv" type="file" required accept=".pdf,.docx" className="input" />)}
      {field('Extra file — photo or other document (PDF, DOCX, JPG, PNG; CV + extra max 4 MB)', <input name="extra" type="file" accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className="input" />)}
      {field('Cover note (optional)', <textarea name="note" maxLength={3000} rows={5} className="input" />, true)}
      {msg && <p role="status" className="text-sm font-medium sm:col-span-2">{msg}</p>}
      <button disabled={busy} className="btn-solid rounded-full py-3 sm:col-span-2">{busy ? 'Sending...' : 'Submit application'}</button>
    </form>
  );
}
