import { PrismaClient } from '@prisma/client';
const g = globalThis;
// lazy client so the build works before `prisma generate` / DB is reachable
export const prisma = new Proxy({}, {
  get(_, key) {
    if (!g.__prisma) g.__prisma = new PrismaClient();
    return g.__prisma[key];
  },
});
