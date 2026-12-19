'use client';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

// Sends to the same /api/inquiry endpoint the other site forms use.
async function send(body) {
  const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
}

function useSubmit() {
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const run = async (body) => {
    setState({ busy: true, ok: false, err: '' });
    try { await send(body); setState({ busy: false, ok: true, err: '' }); }
    catch (e) { setState({ busy: false, ok: false, err: e.message || 'Connection problem. Please try again.' }); }
  };
  return [state, run];
}

const Done = ({ dark, children }) => (
  <div role="status" className={`flex items-start gap-3 rounded-xl p-5 text-sm ${dark ? 'bg-white/10 text-white' : 'border border-green-200 bg-green-50 text-green-800'}`}>
    <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
    <p>{children}</p>
  </div>
);

const Honeypot = ({ value, onChange }) => <input className="absolute -left-[9999px]" tabIndex={-1} autoComplete="off" aria-hidden="true" value={value} onChange={onChange} />;

const field = 'mt-2 w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20';

export function CorporateForm() {
  const [f, setF] = useState({ name: '', phone: '', website: '' });
  const [state, run] = useSubmit();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (state.ok) return <Done dark>Thank you! Our corporate team will call you shortly with next steps.</Done>;
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); run({ type: 'project', name: f.name, phone: f.phone, website: f.website, subject: 'Corporate proposal request', message: `Corporate proposal request from ${f.name}` }); }}
      className="relative space-y-4 rounded-2xl border border-white/10 bg-white/[.06] p-5 sm:p-6"
    >
      <label className="block text-xs font-semibold text-white">Company / your name
        <input required maxLength={120} value={f.name} onChange={set('name')} placeholder="e.g. Acme Properties Ltd." autoComplete="organization" className={field} />
      </label>
      <label className="block text-xs font-semibold text-white">Mobile number
        <input required inputMode="tel" maxLength={30} value={f.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" autoComplete="tel" className={field} />
      </label>
      <Honeypot value={f.website} onChange={set('website')} />
      {state.err && <p role="alert" className="rounded bg-red-500/15 p-2 text-sm text-red-200">{state.err}</p>}
      <button disabled={state.busy} className="w-full rounded-full bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-pdark disabled:opacity-60">
        {state.busy ? 'Sending...' : 'Request a Corporate Proposal'}
      </button>
    </form>
  );
}

export function ConsultationForm() {
  const [f, setF] = useState({ name: '', phone: '', district: '', automate: '', website: '' });
  const [state, run] = useSubmit();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (state.ok) return <Done>Thank you! A RoyalGuardBD expert will call you back soon.</Done>;
  const message = [f.district && `District: ${f.district}`, f.automate && `Wants to automate: ${f.automate}`].filter(Boolean).join('\n');
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); run({ type: 'meeting', name: f.name, phone: f.phone, website: f.website, subject: 'Free consultation', message }); }}
      className="relative grid gap-4 sm:grid-cols-2"
    >
      <label className="text-xs font-semibold text-slate-700">Your name
        <input required maxLength={120} value={f.name} onChange={set('name')} placeholder="e.g. Rahim Ahmed" autoComplete="name" className={field} />
      </label>
      <label className="text-xs font-semibold text-slate-700">Mobile number
        <input required inputMode="tel" maxLength={30} value={f.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" autoComplete="tel" className={field} />
      </label>
      <label className="text-xs font-semibold text-slate-700 sm:col-span-2">District (optional)
        <input maxLength={60} value={f.district} onChange={set('district')} placeholder="e.g. Dhaka" className={field} />
      </label>
      <label className="text-xs font-semibold text-slate-700 sm:col-span-2">What do you want to automate? (optional)
        <textarea rows={2} maxLength={2000} value={f.automate} onChange={set('automate')} placeholder="e.g. Main door lock + living room lights" className={field} />
      </label>
      <Honeypot value={f.website} onChange={set('website')} />
      {state.err && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-600 sm:col-span-2">{state.err}</p>}
      <button disabled={state.busy} className="rounded-full bg-primary py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 transition hover:bg-pdark disabled:opacity-60 sm:col-span-2">
        {state.busy ? 'Sending...' : 'Request Free Consultation'}
      </button>
    </form>
  );
}
