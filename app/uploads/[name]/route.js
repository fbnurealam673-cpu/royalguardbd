import fs from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { uploadDir, MIME } from '@/lib/upload';
import { isChunked, readManifest, loadPart } from '@/lib/videoStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function load(name) {
  try {
    const row = await prisma.media.findUnique({ where: { id: name } });
    if (row && isChunked(row.mime)) { const m = readManifest(row); return m ? { chunked: m, mime: row.mime.replace(/;chunked$/, '') } : null; }
    if (row && row.data && row.data.length) return { buf: Buffer.from(row.data), mime: row.mime };
  } catch {}
  // old uploads (VPS disk) are still served from here as a fallback
  try { return { buf: await fs.readFile(path.join(uploadDir(), name)), mime: null }; } catch { return null; }
}

async function serve(req, { params }, headOnly) {
  const name = path.basename(params.name);
  const found = name.includes('~') ? null : await load(name); // pieces of a video are never served on their own
  // a missing file must never be cached, or it would stay "broken" after it is re-uploaded
  if (!found) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  if (found.chunked) return serveChunked(req, name, found, headOnly);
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

// big uploaded video: answer each range request with at most one stored piece (keeps every response under Vercel's limit)
async function serveChunked(req, name, { chunked: m, mime }, headOnly) {
  const etag = `"${name}-${m.size}"`;
  const headers = {
    'Content-Type': mime,
    'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    ETag: etag,
  };
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
  const range = req.headers.get('range');
  if (!range) {
    // plain download: stream the pieces one after another
    if (headOnly) return new Response(null, { headers: { ...headers, 'Content-Length': String(m.size) } });
    let n = 0;
    const stream = new ReadableStream({
      async pull(ctrl) {
        if (n >= m.parts) return ctrl.close();
        const part = await loadPart(name, n++);
        if (!part) return ctrl.error(new Error('missing part'));
        ctrl.enqueue(new Uint8Array(part));
      },
    });
    return new Response(stream, { headers: { ...headers, 'Content-Length': String(m.size) } });
  }
  const r = /bytes=(\d*)-(\d*)/.exec(range);
  let start = r && r[1] ? parseInt(r[1], 10) : 0;
  let end = r && r[2] ? parseInt(r[2], 10) : m.size - 1;
  if (r && !r[1] && r[2]) { start = Math.max(0, m.size - parseInt(r[2], 10)); end = m.size - 1; }
  if (start >= m.size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${m.size}` } });
  const n = Math.floor(start / m.chunk);
  end = Math.min(end, m.size - 1, (n + 1) * m.chunk - 1);
  const h = { ...headers, 'Content-Range': `bytes ${start}-${end}/${m.size}`, 'Content-Length': String(end - start + 1) };
  if (headOnly) return new Response(null, { status: 206, headers: h });
  const part = await loadPart(name, n);
  if (!part) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const off = start - n * m.chunk;
  return new Response(part.subarray(off, off + (end - start + 1)), { status: 206, headers: h });
}
