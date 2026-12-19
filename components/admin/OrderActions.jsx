'use client';
import { useRouter } from 'next/navigation';

export default function OrderActions({ id, status }) {
  const router = useRouter();
  const change = async (e) => {
    await fetch(`/api/admin/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: e.target.value }) });
    router.refresh();
  };
  const del = async () => { if (confirm('অর্ডার ডিলিট করবেন?')) { await fetch(`/api/admin/orders/${id}`, { method: 'DELETE' }); router.push('/admin/orders'); } };
  return (
    <div className="flex items-center gap-2">
      <select defaultValue={status} onChange={change} className="input w-auto capitalize">
        {['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
      </select>
      <button onClick={del} className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-600">Delete</button>
    </div>
  );
}
