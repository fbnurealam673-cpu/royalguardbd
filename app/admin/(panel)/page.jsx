import Link from 'next/link';
import { Inbox, ShoppingBag, Clock, CalendarDays, Wallet, Package, Tags, Plus, Images, ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { tk } from '@/lib/utils';
export const dynamic = 'force-dynamic';

const STATUS = {
  pending: 'bg-amber-100 text-amber-700', confirmed: 'bg-blue-100 text-blue-700', processing: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-violet-100 text-violet-700', delivered: 'bg-green-100 text-green-700', completed: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-600',
};

export default async function Dashboard() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 6);
  const [orders, pending, todayCount, products, categories, revenue, recent, week, newInq, recentInq] = await Promise.all([
    prisma.order.count(), prisma.order.count({ where: { status: 'pending' } }),
    prisma.order.count({ where: { createdAt: { gte: today } } }), prisma.product.count(), prisma.category.count(),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: 'cancelled' } } }),
    prisma.order.findMany({ orderBy: { id: 'desc' }, take: 8 }),
    prisma.order.findMany({ where: { createdAt: { gte: weekAgo } }, select: { createdAt: true } }),
    prisma.inquiry.count({ where: { status: 'new' } }),
    prisma.inquiry.findMany({ orderBy: { id: 'desc' }, take: 6 }),
  ]);
  const cards = [
    ['Total orders', orders, ShoppingBag, 'bg-blue-50 text-blue-600'], ['Pending', pending, Clock, 'bg-amber-50 text-amber-600'],
    ["Today's orders", todayCount, CalendarDays, 'bg-violet-50 text-violet-600'], ['Revenue', tk(revenue._sum.total || 0), Wallet, 'bg-emerald-50 text-emerald-600'],
    ['New inquiries', newInq, Inbox, 'bg-pink-50 text-pink-600'], ['Products', products, Package, 'bg-rose-50 text-rose-600'], ['Categories', categories, Tags, 'bg-cyan-50 text-cyan-600'],
  ];
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekAgo); d.setDate(d.getDate() + i); return { d, n: 0 }; });
  week.forEach((o) => { const k = new Date(o.createdAt); k.setHours(0, 0, 0, 0); const row = days.find((x) => x.d.getTime() === k.getTime()); if (row) row.n++; });
  const max = Math.max(1, ...days.map((x) => x.n));
  const actions = [['/admin/products', 'নতুন প্রোডাক্ট', Plus], ['/admin/media', 'Media Library', Images], ['/admin/categories', 'ক্যাটাগরি', Tags], ['/admin/orders', 'সব অর্ডার', ShoppingBag]];
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div><h1 className="text-2xl font-bold text-slate-900">Dashboard</h1><p className="text-sm text-slate-500">আপনার স্টোরের আজকের অবস্থা</p></div>
        <div className="flex flex-wrap gap-2">
          {actions.map(([href, label, Icon]) => <Link key={href} href={href} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:border-primary hover:text-primary"><Icon size={14} /> {label}</Link>)}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
        {cards.map(([l, v, Icon, tone]) => (
          <div key={l} className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon size={17} /></span>
            <div className="mt-3 text-xl font-bold text-slate-900">{v}</div>
            <div className="text-xs text-slate-500">{l}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
        <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Latest inquiries & meeting requests</h2><Link href="/admin/inquiries" className="text-xs font-medium text-primary">View all</Link></div>
        {recentInq.length === 0 ? <p className="text-sm text-slate-400">No inquiries yet.</p> : (
          <ul className="divide-y text-sm">{recentInq.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span><b>{i.name}</b> · {i.phone} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs capitalize text-slate-600">{i.type}</span></span><span className="text-xs text-slate-400">{i.status} · {new Date(i.createdAt).toLocaleDateString('en-GB')}</span></li>
          ))}</ul>
        )}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm xl:col-span-1">
          <h2 className="font-semibold text-slate-900">গত ৭ দিনের অর্ডার</h2>
          <div className="mt-4 flex h-40 items-end gap-2">
            {days.map(({ d, n }) => (
              <div key={d.getTime()} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-medium text-slate-500">{n || ''}</span>
                <div className="w-full rounded-t-lg bg-primary/80" style={{ height: `${Math.max(n ? 8 : 3, (n / max) * 100)}%`, opacity: n ? 1 : 0.2 }} />
                <span className="text-[10px] text-slate-400">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="xl:col-span-2">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Recent orders</h2><Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-medium text-primary">সব দেখুন <ArrowRight size={13} /></Link></div>
          <OrdersTable orders={recent} />
        </div>
      </div>
    </div>
  );
}

export function OrdersTable({ orders }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500"><tr>{['Order', 'Customer', 'Phone', 'Payment', 'Total', 'Status', 'Date'].map((h) => <th key={h} className="px-3 py-2.5 font-medium">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {orders.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-400">এখনো কোনো অর্ডার নেই</td></tr>}
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-slate-50/70">
              <td className="px-3 py-2.5"><Link href={`/admin/orders/${o.id}`} className="font-medium text-primary">{o.orderNo}</Link></td>
              <td className="px-3 py-2.5">{o.name}</td><td className="px-3 py-2.5">{o.phone}</td>
              <td className="px-3 py-2.5 uppercase">{o.paymentMethod}</td><td className="px-3 py-2.5 font-medium">{tk(o.total)}</td>
              <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS[o.status] || 'bg-slate-100 text-slate-600'}`}>{o.status}</span></td>
              <td className="whitespace-nowrap px-3 py-2.5 text-slate-500">{new Date(o.createdAt).toLocaleDateString('en-GB')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
