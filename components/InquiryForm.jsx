'use client';
import { useState } from 'react';

const COPY = {
  contact: { button: 'Send message', msg: 'How can we help?', subject: false, date: false },
  project: { button: 'Send inquiry', msg: 'Tell us about your project', subject: false, date: false },
  meeting: { button: 'Book meeting', msg: 'What would you like to discuss? (optional)', subject: false, date: true },
  support: { button: 'Submit request', msg: 'Describe the problem', subject: true, date: false },
  career: { button: 'Apply', msg: 'Tell us about yourself and the role you want', subject: true, date: false },
  affiliate: { button: 'Join as affiliate', msg: 'Tell us how you plan to promote RoyalGuardBD', subject: false, date: false },
};

export default function InquiryForm({ type = 'contact', id }) {
  const c = COPY[type] || COPY.contact;
  const [f, setF] = useState({ name: '', phone: '', email: '', subject: '', message: '', preferredDate: '', website: '', refCode: '' });
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setState({ busy: true, ok: false, err: '' });
    try {
      const r = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, type }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return setState({ busy: false, ok: false, err: d.error || 'Something went wrong. Please try again.' });
      setF({ name: '', phone: '', email: '', subject: '', message: '', preferredDate: '', website: '', refCode: f.refCode });
      setState({ busy: false, ok: true, err: '' });
    } catch { setState({ busy: false, ok: false, err: 'Connection problem. Please try again.' }); }
  }
  if (state.ok) return <div id={id} role="status" className="rounded-2xl border border-green-200 bg-green-50 p-6 text-green-800">Thank you! We have received your request and will contact you soon.</div>;
  return (
    <form id={id} onSubmit={submit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
      <label className="text-sm font-medium">Name *<input required maxLength={120} value={f.name} onChange={set('name')} autoComplete="name" className="input mt-1" /></label>
      <label className="text-sm font-medium">Phone *<input required inputMode="tel" maxLength={30} value={f.phone} onChange={set('phone')} autoComplete="tel" className="input mt-1" /></label>
      <label className="text-sm font-medium sm:col-span-2">Email<input type="email" maxLength={150} value={f.email} onChange={set('email')} autoComplete="email" className="input mt-1" /></label>
      {c.subject && <label className="text-sm font-medium sm:col-span-2">Subject<input maxLength={200} value={f.subject} onChange={set('subject')} className="input mt-1" /></label>}
      {c.date && <label className="text-sm font-medium sm:col-span-2">Preferred date & time<input type="datetime-local" value={f.preferredDate} onChange={set('preferredDate')} className="input mt-1" /></label>}
      <label className="text-sm font-medium sm:col-span-2">{c.msg}<textarea rows={4} maxLength={3000} value={f.message} onChange={set('message')} className="input mt-1" /></label>
      {['contact', 'meeting', 'project'].includes(type) && <label className="text-sm font-medium sm:col-span-2">Referral code (if a friend recommended us)<input maxLength={12} value={f.refCode} onChange={(e) => setF({ ...f, refCode: e.target.value.toUpperCase() })} className="input mt-1 uppercase" /></label>}
      <input className="absolute -left-[9999px]" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
      {state.err && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-600 sm:col-span-2">{state.err}</p>}
      <div className="sm:col-span-2"><button disabled={state.busy} className="btn-solid px-6 py-2.5 text-sm disabled:opacity-60">{state.busy ? 'Sending...' : c.button}</button></div>
    </form>
  );
}
