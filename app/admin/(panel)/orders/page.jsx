import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { OrdersTable } from '../page';
export const dynamic = 'force-dynamic';

const TABS = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default async function Orders({ searchParams }) {
  const st = searchParams.status;
  const orders = await prisma.order.findMany({ where: TABS.includes(st) && st !== 'all' ? { status: st } : {}, orderBy: { id: 'desc' }, take: 200 });
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Orders</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => <Link key={t} href={`/admin/orders?status=${t}`} className={`rounded-full px-3 py-1 text-xs capitalize ${(st || 'all') === t ? 'bg-primary text-white' : 'bg-white'}`}>{t}</Link>)}
      </div>
      <OrdersTable orders={orders} />
    </div>
  );
}
