'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Copy, Check } from 'lucide-react';
import { KINDS, STATUS_LABEL } from '@/lib/affiliate';

const label = 'mb-1.5 block text-xs font-bold text-slate-800';
const box = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-base outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 md:text-sm';
const hint = 'mt-1.5 text-[11px] text-slate-500';

const tk = (n) => '৳' + Number(n || 0).toLocaleString('en-IN');
const BADGE = { confirming: 'bg-blue-50 text-blue-700', pending: 'bg-slate-100 text-slate-600', earned: 'bg-amber-50 text-amber-700', paid: 'bg-emerald-50 text-emerald-700', void: 'bg-red-50 text-red-600' };

export default function AffiliateForm({ intro, wrap }) {
  const [tab, setTab] = useState('register');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', area: '', kind: '', referNow: false, friendName: '', friendPhone: '', agree: false, website: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [me, setMe] = useState(null);
  const [copied, setCopied] = useState(false);
  const [dash, setDash] = useState(null);
  const reg = tab === 'register';
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  useEffect(() => { fetch('/api/affiliate').then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {}); }, []);
  const loadDash = () => fetch('/api/affiliate/dashboard').then((r) => (r.ok ? r.json() : null)).then((d) => d && setDash(d)).catch(() => {});
  useEffect(() => { if (me) loadDash(); else setDash(null); }, [me]);
  // "Log in" links in the page header jump here with #join-login
  useEffect(() => {
    const sync = () => { if (location.hash === '#join-login') { setTab('login'); setErr(''); } };
    sync(); window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  async function submit(e) {
    e.preventDefault(); setErr('');
    setBusy(true);
    try {
      const r = await fetch('/api/affiliate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, mode: tab }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok) { setMe(d.user); setF({ ...f, password: '' }); } else setErr(d.error || 'Something went wrong. Please try again.');
    } catch { setErr('Connection problem, please try again.'); }
    setBusy(false);
  }
  async function logout() { await fetch('/api/affiliate', { method: 'DELETE' }); setMe(null); setTab('login'); }
  async function copy() { try { await navigator.clipboard.writeText(me.code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} }

  const card = 'rounded-3xl bg-white p-4 shadow-[0_20px_60px_-20px_rgba(15,23,42,.25)] ring-1 ring-slate-100 sm:p-5';

  if (me) return (
    <div className={`${wrap} lg:col-span-2`} style={{ gridColumn: '1 / -1' }}>
      <Dashboard me={me} dash={dash} reload={loadDash} logout={logout} copy={copy} copied={copied} />
    </div>
  );

  return (
    <div className={`${wrap} grid items-start gap-10 lg:grid-cols-2`}>
    {intro}
    <div className={card}>
      <div role="tablist" className="grid grid-cols-2 rounded-full bg-slate-100 p-1 text-sm font-semibold">
        {[['register', 'Register'], ['login', 'Log in']].map(([k, t]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setErr(''); }} className={`rounded-full py-2.5 transition ${tab === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>{t}</button>
        ))}
      </div>
      <form onSubmit={submit} className="px-1 pb-2 pt-5 sm:px-2">
        <h3 className="text-lg font-bold">{reg ? 'Become an ambassador' : 'Welcome back'}</h3>
        <p className="mb-5 mt-1 text-xs text-slate-500">{reg ? 'Create your account. Your affiliate code is generated automatically.' : 'Log in with your mobile number and password.'}</p>
        <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <div className="space-y-4">
          {reg && <label className="block"><span className={label}>Full name</span><input required autoComplete="name" value={f.name} onChange={set('name')} className={box} /></label>}
          {reg && <label className="block"><span className={label}>Email</span><input required type="email" autoComplete="email" value={f.email} onChange={set('email')} className={box} /><span className={`${hint} block`}>Used only to reset your password and send programme updates.</span></label>}
          <label className="block"><span className={label}>Mobile number</span>
            <span className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <span className="flex items-center bg-slate-100 px-3.5 text-sm font-semibold text-slate-600">+880</span>
              <input required inputMode="numeric" autoComplete="tel-national" placeholder="01XXX XXXXXX" value={f.phone} onChange={set('phone')} className="min-w-0 flex-1 bg-transparent px-3.5 py-3 text-base outline-none placeholder:text-slate-400 md:text-sm" />
            </span>
            <span className={`${hint} block`}>{reg ? 'You log in with this number.' : ''}</span>
          </label>
          <label className="block"><span className={label}>Password</span>
            <span className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <input required minLength={reg ? 8 : 1} type={show ? 'text' : 'password'} autoComplete={reg ? 'new-password' : 'current-password'} value={f.password} onChange={set('password')} className="min-w-0 flex-1 bg-transparent px-3.5 py-3 text-base outline-none md:text-sm" />
              <button type="button" onClick={() => setShow(!show)} className="m-1.5 rounded-lg bg-slate-100 px-3 text-xs font-bold text-slate-600">{show ? 'Hide' : 'Show'}</button>
            </span>
            {reg && <span className={`${hint} block`}>At least 8 characters</span>}
          </label>
          {reg && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className={label}>Area or city</span><input required placeholder="e.g. Dhanmondi, Dhaka" value={f.area} onChange={set('area')} className={box} /></label>
              <label className="block"><span className={label}>I am a</span>
                <span className="relative block">
                  <select required value={f.kind} onChange={set('kind')} className={`${box} appearance-none pr-9 ${f.kind ? '' : 'text-slate-400'}`}>
                    <option value="" disabled>Choose one</option>
                    {KINDS.map((k) => <option key={k} value={k} className="text-slate-800">{k}</option>)}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </span>
              </label>
            </div>
          )}
          {reg && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-4">
                <div><p className="text-sm font-bold text-slate-700">I want to refer someone now</p><p className="mt-0.5 text-xs text-slate-500">Optional. You can also do this later from your dashboard.</p></div>
                <button type="button" role="switch" aria-checked={f.referNow} aria-label="I want to refer someone now" onClick={() => setF({ ...f, referNow: !f.referNow })} className={`relative h-6 w-11 shrink-0 rounded-full transition ${f.referNow ? 'bg-primary' : 'bg-slate-300'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${f.referNow ? 'left-[22px]' : 'left-0.5'}`} /></button>
              </div>
              {f.referNow && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input required aria-label="Friend's name" placeholder="Friend's name" value={f.friendName} onChange={set('friendName')} className={box} />
                  <input required aria-label="Friend's mobile number" inputMode="numeric" placeholder="Friend's mobile number" value={f.friendPhone} onChange={set('friendPhone')} className={box} />
                </div>
              )}
            </div>
          )}
          {reg && (
            <label className="flex items-start gap-3 text-xs font-semibold text-slate-700">
              <input required type="checkbox" checked={f.agree} onChange={set('agree')} className="mt-0.5 h-4 w-4 shrink-0 accent-[rgb(var(--primary))]" />
              <span>I am 18 or older and agree to the <Link href="/terms" className="text-primary underline-offset-2 hover:underline">programme terms</Link>.</span>
            </label>
          )}
        </div>
        {err && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{err}</p>}
        <button disabled={busy} className="btn-solid mt-5 w-full rounded-full py-3.5 text-sm font-bold shadow-lg shadow-primary/30 disabled:opacity-60">{busy ? 'Please wait...' : reg ? 'Create my account' : 'Log in'}</button>
        {reg && <p className="mt-3 text-center text-[11px] text-slate-500">Payout details are asked later, in your dashboard, when your first reward is due.</p>}
      </form>
    </div>
    </div>
  );
}


function Dashboard({ me, dash, reload, logout, copy, copied }) {
  const [friend, setFriend] = useState({ friendName: '', friendPhone: '' });
  const [fMsg, setFMsg] = useState({ ok: false, t: '' });
  const [pay, setPay] = useState({ method: '', account: '' });
  const [pMsg, setPMsg] = useState({ ok: false, t: '' });
  const [origin, setOrigin] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  useEffect(() => { setOrigin(location.origin); }, []);
  useEffect(() => { if (dash) setPay({ method: dash.user.payoutMethod, account: dash.user.payoutAccount }); }, [dash?.user.payoutMethod, dash?.user.payoutAccount]);
  const link = `${origin}/?ref=${me.code}`;
  const st = dash?.stats;

  async function refer(e) {
    e.preventDefault(); setFMsg({ ok: false, t: '' });
    const r = await fetch('/api/affiliate/refer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(friend) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setFriend({ friendName: '', friendPhone: '' }); setFMsg({ ok: true, t: 'Thank you. We have recorded your referral.' }); reload(); } else setFMsg({ ok: false, t: d.error || 'Something went wrong.' });
  }
  async function savePay(e) {
    e.preventDefault(); setPMsg({ ok: false, t: '' });
    const r = await fetch('/api/affiliate/dashboard', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pay) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) { setPMsg({ ok: true, t: 'Payout details saved.' }); reload(); } else setPMsg({ ok: false, t: d.error || 'Could not save.' });
  }
  async function copyLink() { try { await navigator.clipboard.writeText(link); setCopiedLink(true); setTimeout(() => setCopiedLink(false), 1500); } catch {} }

  const panel = 'rounded-3xl bg-white p-5 shadow-[0_20px_60px_-25px_rgba(15,23,42,.3)] ring-1 ring-slate-100 sm:p-6';
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-[11px] font-bold uppercase tracking-[.18em] text-primary">Your dashboard</p><h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Welcome, {me.name}</h2></div>
        <button type="button" onClick={logout} className="text-sm font-semibold text-slate-500 underline">Log out</button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className={panel}>
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Your affiliate code{dash ? ` · ${dash.user.rate}% rate` : ''}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-4xl font-extrabold tracking-widest text-primary">{me.code}</p>
            <button type="button" onClick={copy} className="btn-outline rounded-full px-4 py-2 text-xs">{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy code</>}</button>
          </div>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-widest text-slate-500">Your share link</p>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3">
            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">{link}</p>
            <button type="button" onClick={copyLink} className="btn-outline shrink-0 rounded-full px-3 py-1.5 text-xs">{copiedLink ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}</button>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Your friend opens this link, or gives your code at checkout or when they contact us, and the referral is recorded in your name.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[['Referrals', st ? st.total : '-'], ['Being confirmed', st ? st.confirming : '-'], ['Earned, payout due', st ? tk(st.earned) : '-'], ['Paid so far', st ? tk(st.paid) : '-']].map(([t, v]) => (
            <div key={t} className="rounded-2xl bg-white p-4 ring-1 ring-slate-100"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{t}</p><p className="mt-2 text-2xl font-extrabold text-slate-900">{v}</p></div>
          ))}
        </div>
      </div>

      <div className={panel}>
        <h3 className="font-bold text-slate-900">Your referrals</h3>
        {!dash ? <p className="mt-3 text-sm text-slate-500">Loading...</p> : dash.referrals.length === 0 ? <p className="mt-3 text-sm text-slate-500">No referrals yet. Share your link or code, or add a friend below.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead><tr className="text-[10px] font-semibold uppercase tracking-widest text-slate-500"><th className="py-2 pr-3 font-semibold">Friend</th><th className="px-3 py-2 font-semibold">Status</th><th className="px-3 py-2 text-right font-semibold">Order value</th><th className="py-2 pl-3 text-right font-semibold">Reward</th></tr></thead>
              <tbody>{dash.referrals.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="py-3 pr-3"><b className="block text-slate-900">{r.name}</b><span className="text-xs text-slate-500">{r.phone} · {new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></td>
                  <td className="px-3 py-3"><span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${BADGE[r.status] || BADGE.pending}`}>{STATUS_LABEL[r.status] || r.status}</span></td>
                  <td className="px-3 py-3 text-right text-slate-600">{r.amount ? tk(r.amount) : '-'}</td>
                  <td className="py-3 pl-3 text-right font-bold text-primary">{r.reward ? tk(r.reward) : '-'}</td>
                </tr>))}</tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <form onSubmit={refer} className={panel}>
          <h3 className="font-bold text-slate-900">Refer someone now</h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">Tell us who you referred, before they buy or within 24 hours of their purchase.</p>
          <div className="space-y-3">
            <input required aria-label="Friend's name" placeholder="Friend's name" value={friend.friendName} onChange={(e) => setFriend({ ...friend, friendName: e.target.value })} className={box} />
            <input required inputMode="numeric" aria-label="Friend's mobile number" placeholder="Friend's mobile (01XXX XXXXXX)" value={friend.friendPhone} onChange={(e) => setFriend({ ...friend, friendPhone: e.target.value })} className={box} />
          </div>
          {fMsg.t && <p role="status" className={`mt-3 rounded-lg px-3 py-2 text-sm ${fMsg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{fMsg.t}</p>}
          <button className="btn-solid mt-4 w-full rounded-full py-3 text-sm font-bold">Add referral</button>
        </form>
        <form onSubmit={savePay} className={panel}>
          <h3 className="font-bold text-slate-900">Payout details</h3>
          <p className="mb-4 mt-1 text-xs text-slate-500">Where we send your rewards, within 7 working days after an order is complete.</p>
          <div className="space-y-3">
            <span className="relative block">
              <select required value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })} className={`${box} appearance-none pr-9 ${pay.method ? '' : 'text-slate-400'}`}>
                <option value="" disabled>Choose bKash, Nagad or bank</option>
                {['bKash', 'Nagad', 'Bank account'].map((m) => <option key={m} value={m} className="text-slate-800">{m}</option>)}
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </span>
            <input required aria-label="Account" placeholder={pay.method === 'Bank account' ? 'Bank, branch, account name and number' : 'Mobile number (01XXXXXXXXX)'} value={pay.account} onChange={(e) => setPay({ ...pay, account: e.target.value })} className={box} />
          </div>
          {pMsg.t && <p role="status" className={`mt-3 rounded-lg px-3 py-2 text-sm ${pMsg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{pMsg.t}</p>}
          <button className="btn-outline mt-4 w-full rounded-full py-3 text-sm font-bold">Save payout details</button>
        </form>
      </div>
    </div>
  );
}
