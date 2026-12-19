import SafeImg from '@/components/SafeImg';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { tk } from '@/lib/utils';
import OrderActions from '@/components/admin/OrderActions';
export const dynamic = 'force-dynamic';

export default async function OrderDetail({ params }) {
  const o = await prisma.order.findUnique({ where: { id: Number(params.id) }, include: { items: true } });
  if (!o) notFound();
  const row = (k, v) => <div className="flex justify-between gap-4 py-1.5 text-sm"><span className="text-slate-500">{k}</span><span className="text-right font-medium">{v}</span></div>;
  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Order {o.orderNo}</h1>
        <OrderActions id={o.id} status={o.status} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white p-4">
          <h2 className="mb-2 font-semibold">Customer</h2>
          {row('Name', o.name)}{row('Phone', o.phone)}{row('Address', o.address)}{row('Area', o.area === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka')}{o.note && row('Note', o.note)}
        </div>
        <div className="rounded-xl bg-white p-4">
          <h2 className="mb-2 font-semibold">Payment</h2>
          {row('Method', o.paymentMethod.toUpperCase())}{o.trxId && row('TrxID', o.trxId)}{row('Subtotal', tk(o.subtotal))}{row('Delivery', tk(o.delivery))}{o.discount > 0 && row('Referral discount', '− ' + tk(o.discount))}{o.refCode && row('Referral code', o.refCode)}{row('Total', tk(o.total))}
        </div>
      </div>
      <div className="rounded-xl bg-white p-4">
        <h2 className="mb-2 font-semibold">Items</h2>
        {o.items.map((i) => (
          <div key={i.id} className="flex items-center gap-3 border-t py-2 text-sm">
            <SafeImg src={i.image} alt={i.name} className="h-12 w-12 rounded object-cover" />
            <span className="flex-1">{i.name} × {i.qty}</span><span>{tk(i.price * i.qty)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
