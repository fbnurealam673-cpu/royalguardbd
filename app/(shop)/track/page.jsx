import { prisma } from '@/lib/prisma';
import { getCustomer } from '@/lib/auth';
import { tk } from '@/lib/utils';
import Logout from '@/components/Logout';

const ST = { pending: 'Pending', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };

export default async function Track({ searchParams }) {
  const no = String(searchParams.no || '').trim();
  const phone = String(searchParams.phone || '').trim();
  const me = await getCustomer();
  const found = no && phone ? await prisma.order.findFirst({ where: { orderNo: no, phone } }) : null;
  const mine = me ? await prisma.order.findMany({ where: { customerId: me.cid }, orderBy: { id: 'desc' }, take: 20 }) : [];
  const card = (o) => (
    <div key={o.id} className="flex justify-between gap-3 rounded-xl border bg-white p-3 text-sm">
      <div><b>{o.orderNo}</b><div className="text-slate-500">{new Date(o.createdAt).toLocaleDateString('en-GB')}</div></div>
      <div className="text-right"><b>{tk(o.total)}</b><div className="text-primary">{ST[o.status] || o.status}</div></div>
    </div>
  );
  return (
    <div className="mx-auto max-w-md space-y-3 px-3 py-6">
      <h1 className="text-xl font-semibold">Track order</h1>
      <form className="space-y-2">
        <input name="no" required defaultValue={no} placeholder="Order number" className="input !text-base" />
        <input name="phone" required defaultValue={phone} placeholder="Mobile number" className="input !text-base" />
        <button className="btn-solid w-full py-2.5 text-sm">Search</button>
      </form>
      {found ? card(found) : no && <p className="text-sm text-red-600">No order found with these details.</p>}
      {me && <><h2 className="pt-4 font-semibold">My orders</h2>{mine.length ? mine.map(card) : <p className="text-sm text-slate-500">Orders placed while logged in appear here.</p>}<Logout /></>}
    </div>
  );
}
