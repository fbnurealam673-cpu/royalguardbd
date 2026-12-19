const hits = new Map(); // per server instance
export function limited(key, max, ms = 600000) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < ms);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}
export const ip = (req) => req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
