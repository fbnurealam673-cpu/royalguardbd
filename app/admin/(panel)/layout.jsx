import { getSettings } from '@/lib/settings';
import AdminNav from '@/components/admin/AdminNav';

export const metadata = { title: 'Admin' };

export default async function PanelLayout({ children }) {
  const s = await getSettings();
  return (
    <div className="min-h-screen bg-slate-100/80 md:flex">
      <AdminNav siteName={s.siteName} />
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
