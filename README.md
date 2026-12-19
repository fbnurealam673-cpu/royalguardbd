# RoyalGuardBD — Next.js + Tailwind + Prisma (MySQL)

Storefront + admin dashboard (`/admin`). Sob content, SEO, color, font, menu dashboard theke change kora jay.

## Local e chalate (PC)
1. MySQL 8 chalu rakho, ekta empty database banao: `CREATE DATABASE royalguardbd CHARACTER SET utf8mb4;`
2. `cp .env.example .env` (Windows: `copy .env.example .env`), tarpor `.env` e `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` thik koro.
3. Commands:
```bash
npm install
npx prisma db push      # tables toiri
npm run seed            # admin + settings + categories + pages + FAQ + menu (demo product na chaile: SEED_DEMO=false npm run seed)
npm run dev             # http://localhost:3000
```
Admin: http://localhost:3000/admin (seed e deya email/password).

## Online deploy
- **VPS / cPanel:** `npm run build && npm start` (port 3000), nginx proxy, `client_max_body_size 50M;` (image upload). HTTPS hole `.env` e `COOKIE_SECURE="true"`.
- **Vercel:** hosted MySQL (TiDB Cloud / Aiven) lagbe. Vercel e `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `COOKIE_SECURE=true`, `NEXT_PUBLIC_SITE_URL` env dao. Prothombar `npx prisma db push` ar `npm run seed` nijer PC theke oi DATABASE_URL diye chalao. Er por protibar Vercel deploy er somoy `scripts/db-sync.js` nije theke notun table/column database e jog kore. Data muche jay emon kono change hole deploy theme jay, live site ager motoi chole.

## Dashboard theke ki ki change kora jay
| Menu | Ki change hobe |
|---|---|
| Appearance | Logo, main color, text/background/footer color, font, logo size, hero text |
| Home texts & order | Home section er title, sub text, section order (comma list), hero buttons |
| Banners | Hero slider image (alt text soho), promo cards |
| Stats strip / Client logos / Client stories / Standard points / FAQ | Home page er oi oi section |
| Menu & footer links | Top menu, dropdown (About), footer link gulo |
| Products / Categories | Price, discount, images + alt text, focus keyword, secondary keyword, meta title, meta description (live SEO checklist soho) |
| Pages | About, Privacy, Terms, Refund, Career, Affiliates, Book meeting, Support... shob page er content + SEO |
| Inquiries & meetings | Contact / project / meeting / support / career form e asha shob request, status soho |
| Orders | Cart/checkout order (bKash, Nagad, COD) |
| Tracking & SEO | Google Search Console, GA4, GTM, Facebook/TikTok pixel |
| Settings | Phone, email, address, social links, delivery charge, password |

## SEO ja ja ache
- Prottek page/product/category e: meta title, meta description, focus keyword, secondary keywords, image alt text, share image
- Auto canonical URL, Open Graph/Twitter card, `sitemap.xml`, `robots.txt`
- JSON-LD: Organization, LocalBusiness, WebSite, FAQPage, Breadcrumb, Product
- Settings > Website URL dite hobe (sitemap ar share link er jonno)

## Uploads
Image/video database e save hoy (Media Library). Tai Vercel e-o kaj kore. DB backup rakho.
