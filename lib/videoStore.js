// Big videos are kept in the database in 3 MB pieces, because Vercel allows ~4.5 MB per request/response.
// Media row `<id>`        → mime "video/mp4;chunked", data = JSON {size, chunk, parts}
// Media rows `<id>~0..n`  → mime "application/x-part", data = the bytes
import { prisma } from './prisma';

export const CHUNK = 3 * 1024 * 1024;
export const MAX_VIDEO = 200 * 1024 * 1024;
export const PART_MIME = 'application/x-part';
export const VIDEO_ID = /^[a-f0-9]{16}\.(mp4|webm)$/;

export const partId = (id, n) => `${id}~${n}`;
export const isChunked = (mime) => /;chunked$/.test(mime || '');

export function readManifest(row) {
  try {
    const m = JSON.parse(Buffer.from(row.data).toString('utf8'));
    if (m && m.size > 0 && m.chunk > 0 && m.parts > 0) return m;
  } catch {}
  return null;
}

export async function loadPart(id, n) {
  const row = await prisma.media.findUnique({ where: { id: partId(id, n) } });
  return row?.data ? Buffer.from(row.data) : null;
}

// remove an uploaded video (manifest + all pieces); safe to call for any /uploads/ url
export async function deleteVideo(url) {
  const id = String(url || '').replace(/^\/uploads\//, '');
  if (!VIDEO_ID.test(id)) return;
  await prisma.media.deleteMany({ where: { OR: [{ id }, { id: { startsWith: id + '~' } }] } }).catch(() => {});
}
