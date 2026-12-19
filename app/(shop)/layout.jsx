import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import CartProvider from '@/components/CartProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Tracking from '@/components/Tracking';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import RefCapture from '@/components/RefCapture';

export default async function ShopLayout({ children }) {
  const [s, categories, menu] = await Promise.all([
    getSettings(),
    prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, inMenu: true, inNav: true, parentId: true, name: true, slug: true, image: true } }).catch((e) => { console.error('DB error (categories):', e.message); return []; }),
    prisma.menuItem.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }).catch(() => []),
  ]);
  const top = menu.filter((m) => m.area === 'header');
  const foot = (area) => menu.filter((m) => m.area === area);
  return (
    <CartProvider>
      <Tracking s={s} />
      <RefCapture />
      <Header siteName={s.siteName} logo={s.logo} marquee={s.marquee} phone={s.phone} logoHeight={s.logoHeight} logoHeightMobile={s.logoHeightMobile} categories={categories} menu={top} meetingText={s.bookMeetingText} meetingLink={s.bookMeetingLink} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer s={s} categories={categories.filter((c) => !c.parentId && c.inMenu)} quick={foot('footerQuick')} support={foot('footerSupport')} legal={foot('footerLegal')} />
      <FloatingWhatsApp number={s.whatsapp} />
    </CartProvider>
  );
}
