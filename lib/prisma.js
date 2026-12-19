import { PrismaClient } from '@prisma/client';
const g = globalThis;
// lazy client so the build works before `prisma generate` / DB is reachable
export const prisma = new Proxy({}, {
  get(_, key) {
    if (!g.__prisma) g.__prisma = new PrismaClient();
    const v = g.__prisma[key];
    // client methods ($transaction, $queryRaw...) must run on the real client, not on this wrapper
    return typeof key === 'string' && key.startsWith('$') && typeof v === 'function' ? v.bind(g.__prisma) : v;
  },
});
