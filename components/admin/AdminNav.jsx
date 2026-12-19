'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, ShoppingBag, Package, Tags, Image, Images, FileText, Palette, Settings, LogOut, Menu, X, ExternalLink, BarChart3, Inbox, ListOrdered, HelpCircle, Building2, Video, Link2, Award, Users } from 'lucide-react';

const GROUPS = [
  ['Overview', [['/admin', 'Dashboard', LayoutDashboard], ['/admin/inquiries', 'Inquiries & meetings', Inbox], ['/admin/orders', 'Orders', ShoppingBag]]],
  ['Catalog', [['/admin/products', 'Products', Package], ['/admin/categories', 'Categories', Tags], ['/admin/media', 'Media Library', Images]]],
  ['Storefront', [['/admin/banners', 'Banners', Image], ['/admin/sections', 'Product Sections', Package], ['/admin/content', 'Page design edit', FileText], ['/admin/pages', 'Pages', FileText], ['/admin/appearance', 'Appearance', Palette], ['/admin/home', 'Home texts & order', LayoutDashboard]]],
  ['Home page content', [['/admin/stats', 'Stats strip', ListOrdered], ['/admin/clients', 'Client logos', Building2], ['/admin/stories', 'Client stories', Video], ['/admin/features', 'Standard points', Award], ['/admin/faqs', 'FAQ', HelpCircle], ['/admin/jobs', 'Career jobs', Award], ['/admin/comparisons', 'Popular comparisons', Award], ['/admin/menu', 'Menu & footer links', Link2]]],
  ['Growth', [['/admin/affiliates', 'Affiliates', Users], ['/admin/referrals', 'Referrals & rewards', Award], ['/admin/tracking', 'Tracking & SEO', BarChart3], ['/admin/settings', 'Settings', Settings]]],
];

export default function AdminNav({ siteName }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); router.push('/admin/login'); };
  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-slate-900 px-4 py-3 text-white md:hidden">
        <span className="font-semibold">{siteName} <span className="font-normal text-slate-400">Admin</span></span>
        <button aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      <aside className={`${open ? 'block' : 'hidden'} w-full shrink-0 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300 md:sticky md:top-0 md:block md:h-screen md:w-60 md:overflow-y-auto`}>
        <div className="hidden items-center gap-2.5 px-5 py-5 md:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-base font-bold text-white shadow-lg shadow-primary/30">{String(siteName || 'D').trim().charAt(0).toUpperCase()}</span>
          <div className="min-w-0"><div className="truncate font-semibold leading-tight text-white">{siteName}</div><div className="text-[11px] text-slate-500">Admin panel</div></div>
        </div>
        <nav className="px-3 pb-5">
          {GROUPS.map(([group, links]) => (
            <div key={group} className="mt-3 first:mt-0">
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{group}</div>
              <div className="space-y-0.5">
                {links.map(([href, label, Icon]) => {
                  const on = href === '/admin' ? path === href : path.startsWith(href);
                  return (
                    <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${on ? 'bg-primary text-white shadow-md shadow-primary/25' : 'hover:bg-white/10 hover:text-white'}`}>
                      <Icon size={16} /> {label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mt-4 space-y-0.5 border-t border-white/10 pt-3">
            <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/10 hover:text-white"><ExternalLink size={16} /> View site</a>
            <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-red-500/15 hover:text-red-300"><LogOut size={16} /> Logout</button>
          </div>
        </nav>
      </aside>
    </>
  );
}
