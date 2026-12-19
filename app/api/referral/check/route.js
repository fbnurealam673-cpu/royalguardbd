import { NextResponse } from 'next/server';
import { friendDiscount } from '@/lib/affiliateServer';
import { limited, ip } from '@/lib/limit';
export const dynamic = 'force-dynamic';

// checkout preview: does this code give the friend ৳500 off?
export async function GET(req) {
  if (limited('refchk:' + ip(req), 60)) return NextResponse.json({ valid: false, discount: 0 }, { status: 429 });
  const q = new URL(req.url).searchParams;
  const { aff, discount } = await friendDiscount({ code: q.get('code'), phone: q.get('phone'), subtotal: q.get('subtotal') });
  return NextResponse.json({ valid: !!aff, discount });
}
