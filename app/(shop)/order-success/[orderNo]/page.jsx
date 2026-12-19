import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { tk } from '@/lib/utils';
import TrackEvent from '@/components/TrackEvent';

export const metadata = { robots: { index: false, follow: true } };

export default async function Success({ params }) {
  const o = await prisma.order.findUnique({ where: { orderNo: params.orderNo }, include: { items: true } });
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      {o && <TrackEvent event="purchase" data={{ orderNo: o.orderNo, items: o.items.map((i) => ({ id: i.productId ?? i.id, name: i.name, price: i.price, qty: i.qty })) }} />}
      <CheckCircle2 className="mx-auto text-green-500" size={64} />
      <h1 className="mt-4 text-2xl font-semibold">Order placed!</h1>
      <p className="mt-2 text-slate-500">Our team will call you shortly to confirm.</p>
      <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
        <div>Order no: <b>{params.orderNo}</b></div>
        {o && <div className="mt-1">Total: <b>{tk(o.total)}</b></div>}
      </div>
      <Link href="/" className="btn-solid mt-6 px-6 py-2.5 text-sm">Continue shopping</Link>
    </div>
  );
}
