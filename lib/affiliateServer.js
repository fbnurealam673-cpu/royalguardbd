import { prisma } from './prisma';
import { rewardFor, FRIEND_MIN, FRIEND_OFF, isRef } from './affiliate';

export const normPhone = (v) => String(v || '').replace(/[\s\-()]/g, '').replace(/^\+?880/, '0');
export const ratePct = (a) => (a.isCustomer || a.kind === 'RoyalGuardBD customer' ? 6 : 4);
export const cleanCode = (c) => (isRef(c) ? String(c).trim().toUpperCase() : '');

export async function activeAffiliate(code) {
  const c = cleanCode(code);
  if (!c) return null;
  const a = await prisma.affiliate.findUnique({ where: { code: c } });
  return a && a.status === 'active' ? a : null;
}

// was this person already in contact with RoyalGuardBD (an order or an inquiry) before now?
async function alreadyKnown(phone, exceptInquiryId) {
  const [o, i] = await Promise.all([
    prisma.order.count({ where: { phone } }),
    prisma.inquiry.count({ where: { phone, ...(exceptInquiryId ? { id: { not: exceptInquiryId } } : {}) } }),
  ]);
  return o + i > 0;
}

// friend's first-order discount (server decides, checkout only previews it)
export async function friendDiscount({ code, phone, subtotal }) {
  const a = await activeAffiliate(code);
  const ph = normPhone(phone);
  if (!a || (ph && a.phone === ph)) return { aff: null, discount: 0 };
  if (Number(subtotal) < FRIEND_MIN) return { aff: a, discount: 0 };
  if (ph && (await prisma.order.count({ where: { phone: ph } })) > 0) return { aff: a, discount: 0 };
  return { aff: a, discount: FRIEND_OFF };
}

// someone you referred by name + number (dashboard / sign-up form)
export async function createManualReferral(aff, friendName, friendPhoneRaw) {
  const friendPhone = normPhone(friendPhoneRaw);
  if (!/^01[3-9]\d{8}$/.test(friendPhone)) return { error: 'Please enter a valid mobile number for your friend.' };
  if (friendPhone === aff.phone) return { error: 'You cannot refer yourself.' };
  const name = String(friendName || '').trim().slice(0, 120);
  if (name.length < 2) return { error: "Please enter your friend's name." };
  if (await prisma.referral.findFirst({ where: { affiliateId: aff.id, friendPhone, status: { not: 'void' } } })) return { error: 'You have already referred this number.' };
  const known = await alreadyKnown(friendPhone);
  const r = await prisma.referral.create({ data: { affiliateId: aff.id, source: 'manual', friendName: name, friendPhone, ratePct: ratePct(aff), status: known ? 'confirming' : 'pending' } });
  await prisma.inquiry.create({ data: { type: 'affiliate', name, phone: friendPhone, subject: `Referral by ${aff.name} (${aff.code})`, message: `Referred by ${aff.name}, mobile ${aff.phone}, code ${aff.code}.` } });
  return { referral: r };
}

// a friend contacted us through a link / code
export async function recordInquiryReferral({ code, name, phone, inquiryId }) {
  const aff = await activeAffiliate(code);
  const ph = normPhone(phone);
  if (!aff || !/^01[3-9]\d{8}$/.test(ph) || aff.phone === ph) return;
  if (await prisma.referral.findFirst({ where: { friendPhone: ph, status: { not: 'void' } } })) return; // first claim stays; admin sees later claims on orders
  const known = await alreadyKnown(ph, inquiryId);
  await prisma.referral.create({ data: { affiliateId: aff.id, source: 'link', friendName: String(name).slice(0, 120), friendPhone: ph, ratePct: ratePct(aff), status: known ? 'confirming' : 'pending' } });
}

// an order was placed: link it to a referral (or create one)
export async function recordOrderReferral({ order, code }) {
  const ph = order.phone;
  const aff = await activeAffiliate(code);
  const validAff = aff && aff.phone !== ph ? aff : null;
  const amount = Math.max(0, order.subtotal - (order.discount || 0));
  const open = await prisma.referral.findMany({ where: { friendPhone: ph, status: { in: ['pending', 'confirming'] }, orderId: null }, orderBy: { id: 'asc' } });
  const mine = open.find((r) => !validAff || r.affiliateId === validAff.id) || null;
  // more than one person claims the same customer -> ask the customer
  const others = await prisma.referral.findMany({ where: { friendPhone: ph, status: { not: 'void' }, ...(validAff ? { affiliateId: { not: validAff.id } } : {}) } });
  const conflict = validAff ? others.length > 0 : open.length > 1;
  const priorOrder = (await prisma.order.count({ where: { phone: ph, id: { not: order.id } } })) > 0;
  if (mine) {
    await prisma.referral.update({ where: { id: mine.id }, data: { orderId: order.id, amount, friendName: mine.friendName || order.name, ratePct: ratePct(await prisma.affiliate.findUnique({ where: { id: mine.affiliateId } })), status: conflict || mine.status === 'confirming' ? 'confirming' : 'pending' } });
  } else if (validAff) {
    await prisma.referral.create({ data: { affiliateId: validAff.id, orderId: order.id, source: 'order', friendName: order.name, friendPhone: ph, amount, ratePct: ratePct(validAff), status: conflict || priorOrder ? 'confirming' : 'pending' } });
  } else return;
  if (conflict) await prisma.referral.updateMany({ where: { friendPhone: ph, status: 'pending' }, data: { status: 'confirming' } });
}

// admin changed an order status -> move the linked referral along
export async function settleOrderReferrals(orderId, status) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return;
  const refs = await prisma.referral.findMany({ where: { orderId }, include: { affiliate: true } });
  for (const r of refs) {
    if (r.status === 'paid') continue;
    if (status === 'cancelled') await prisma.referral.update({ where: { id: r.id }, data: { status: 'void', reward: 0 } });
    else if (status === 'delivered' && r.status === 'pending') {
      const pct = ratePct(r.affiliate);
      await prisma.referral.update({ where: { id: r.id }, data: { status: 'earned', ratePct: pct, reward: rewardFor(r.amount, pct) } });
    } else if (status !== 'delivered' && r.status === 'earned') await prisma.referral.update({ where: { id: r.id }, data: { status: 'pending', reward: 0 } });
    else if (status !== 'cancelled' && r.status === 'void') await prisma.referral.update({ where: { id: r.id }, data: { status: 'pending' } });
  }
  // first purchase from RoyalGuardBD -> this person now earns the customer rate
  if (status === 'delivered') await prisma.affiliate.updateMany({ where: { phone: order.phone }, data: { isCustomer: true } });
}

const mask = (p) => String(p).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
export async function dashboard(aff) {
  const rows = await prisma.referral.findMany({ where: { affiliateId: aff.id }, orderBy: { id: 'desc' }, take: 200 });
  const sum = (st) => rows.filter((r) => r.status === st).reduce((t, r) => t + r.reward, 0);
  return {
    user: { name: aff.name, code: aff.code, rate: ratePct(aff), payoutMethod: aff.payoutMethod || '', payoutAccount: aff.payoutAccount || '' },
    stats: { total: rows.filter((r) => r.status !== 'void').length, confirming: rows.filter((r) => r.status === 'confirming').length, pending: rows.filter((r) => r.status === 'pending').length, earned: sum('earned'), paid: sum('paid') },
    referrals: rows.map((r) => ({ id: r.id, name: r.friendName, phone: mask(r.friendPhone), status: r.status, amount: r.amount, reward: r.reward, rate: r.ratePct, date: r.createdAt })),
  };
}
