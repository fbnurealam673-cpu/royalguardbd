import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { getCustomer } from '@/lib/auth';
import { limited, ip } from '@/lib/limit';
import { imgs } from '@/lib/utils';
import { friendDiscount, recordOrderReferral, cleanCode } from '@/lib/affiliateServer';

export async function POST(req) {
  if (limited('order:' + ip(req), 15)) return NextResponse.json({ error: 'একটু পরে আবার চেষ্টা করুন' }, { status: 429 });
  const b = await req.json();
  const name = String(b.name || '').trim();
  const phone = String(b.phone || '').trim();
  const address = String(b.address || '').trim();
  const area = b.area === 'outside' ? 'outside' : 'dhaka';
  const method = ['cod', 'bkash', 'nagad'].includes(b.paymentMethod) ? b.paymentMethod : 'cod';
  const trxId = String(b.trxId || '').trim();
  const bad = (m) => NextResponse.json({ error: m }, { status: 400 });

  if (name.length < 2) return bad('আপনার নাম লিখুন');
  if (!/^01[3-9]\d{8}$/.test(phone)) return bad('সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)');
  if (address.length < 5) return bad('সম্পূর্ণ ঠিকানা লিখুন');
  if (method !== 'cod' && trxId.length < 4) return bad('Transaction ID (TrxID) দিন');
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 50) return bad('কার্ট খালি বা অনেক বেশি আইটেম');
  if (method !== 'cod' && (await prisma.order.findFirst({ where: { trxId } }))) return bad('এই TrxID আগে ব্যবহার হয়েছে');

  const ids = b.items.map((i) => Number(i.id));
  const products = await prisma.product.findMany({ where: { id: { in: ids }, active: true } });
  const lines = [];
  for (const it of b.items) {
    const p = products.find((x) => x.id === Number(it.id));
    const qty = Math.max(1, Math.min(99, Number(it.qty) || 1));
    if (p && !p.priceOnRequest) lines.push({ productId: p.id, name: it.option && imgs(p.options).includes(it.option) ? `${p.name} (${it.option})` : p.name, image: imgs(p.images)[0] || null, price: p.price, qty });
  }
  if (!lines.length) return bad('প্রোডাক্ট পাওয়া যায়নি');

  const s = await getSettings();
  const subtotal = lines.reduce((t, l) => t + l.price * l.qty, 0);
  const delivery = Number(area === 'dhaka' ? s.deliveryDhaka : s.deliveryOutside) || 0;
  const orderNo = 'DV' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  const me = await getCustomer();

  // referral: a typed code wins over the one saved from a share link
  const refCode = cleanCode(b.refCode) || cleanCode(req.cookies.get('aff_ref')?.value);
  let disc = { aff: null, discount: 0 };
  try { if (refCode) disc = await friendDiscount({ code: refCode, phone, subtotal }); } catch {}

  const order = await prisma.order.create({
    data: {
      orderNo, refCode: disc.aff?.code ?? null, discount: disc.discount, customerId: me?.cid ?? null, name, phone, address, area, paymentMethod: method,
      trxId: method === 'cod' ? null : trxId, note: String(b.note || '').trim() || null,
      subtotal, delivery, total: subtotal + delivery - disc.discount, items: { create: lines },
    },
  });
  // never let referral bookkeeping break an order
  try { await recordOrderReferral({ order, code: disc.aff?.code }); } catch (e) { console.error('referral:', e.message); }
  return NextResponse.json({ orderNo });
}
