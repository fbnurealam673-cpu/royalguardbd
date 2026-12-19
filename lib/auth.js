import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { jwtKey as secret } from './secret';
export async function signAdmin(payload) {
  return new SignJWT({ ...payload, role: 'admin' }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('7d').sign(secret());
}
export async function getAdmin() {
  const t = cookies().get('admin_token')?.value;
  if (!t) return null;
  try { const p = (await jwtVerify(t, secret())).payload; return p.role === 'admin' ? p : null; } catch { return null; }
}

export async function signCustomer(c) {
  return new SignJWT({ cid: c.id, role: 'customer' }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(secret());
}
export async function getCustomer() {
  const t = cookies().get('customer_token')?.value;
  if (!t) return null;
  try {
    const p = (await jwtVerify(t, secret())).payload;
    return p.role === 'customer' ? p : null;
  } catch { return null; }
}

export async function signAffiliate(a) {
  return new SignJWT({ aid: a.id, role: 'affiliate' }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(secret());
}
export async function getAffiliate() {
  const t = cookies().get('affiliate_token')?.value;
  if (!t) return null;
  try {
    const p = (await jwtVerify(t, secret())).payload;
    return p.role === 'affiliate' ? p : null;
  } catch { return null; }
}
