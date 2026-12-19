import fs from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { uploadDir, MIME } from '@/lib/upload';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function load(name) {
  try {
    const row = await prisma.media.findUnique({ where: { id: name } });
    if (row && row.data && row.data.length) return { buf: Buffer.from(row.data), mime: row.mime };
  } catch {}
  // old uploads (VPS disk) are still served from here as a fallback
  try { return { buf: await fs.readFile(path.join(uploadDir(), name)), mime: null }; } catch { return null; }
}

async function serve(req, { params }, headOnly) {
  const name = path.basename(params.name);
  const found = await load(name);
  // a missing file must never be cached, or it would stay "broken" after it is re-uploaded
  if (!found) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const { buf } = found;
  const ext = path.extname(name).toLowerCase();
  const etag = `"${name}-${buf.length}"`;
  const headers = {
    'Content-Type': found.mime || MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    ETag: etag,
  };
  if (ext === '.svg') headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
  const range = req.headers.get('range');
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? Math.min(parseInt(m[2], 10), buf.length - 1) : buf.length - 1;
    if (m && !m[1] && m[2]) { start = Math.max(0, buf.length - parseInt(m[2], 10)); end = buf.length - 1; } // bytes=-N
    if (start > end || start >= buf.length) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.length}` } });
    return new Response(headOnly ? null : buf.subarray(start, end + 1), {
      status: 206,
      headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Content-Length': String(end - start + 1) },
    });
  }
  return new Response(headOnly ? null : buf, { headers: { ...headers, 'Content-Length': String(buf.length) } });
}

export const GET = (req, ctx) => serve(req, ctx, false);
export const HEAD = (req, ctx) => serve(req, ctx, true);
