import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sniff } from '@/lib/media';
import { CHUNK, MAX_VIDEO, PART_MIME, VIDEO_ID, partId, deleteVideo } from '@/lib/videoStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const err = (error, status = 400) => NextResponse.json({ error }, { status });

// step=start → new id;  step=finish → check every piece arrived and publish the video
export async function POST(req) {
  const step = new URL(req.url).searchParams.get('step');
  const b = await req.json().catch(() => ({}));
  if (step === 'start') {
    const name = String(b.name || '').toLowerCase();
    const ext = name.endsWith('.webm') || b.type === 'video/webm' ? '.webm' : name.endsWith('.mp4') || b.type === 'video/mp4' ? '.mp4' : '';
    if (!ext) return err('শুধু MP4 বা WEBM ভিডিও আপলোড করা যাবে।');
    const size = Number(b.size) || 0;
    if (size <= 0) return err('ফাইলটা খালি।');
    if (size > MAX_VIDEO) return err(`ভিডিও ${Math.round(MAX_VIDEO / 1048576)} MB এর বেশি। ছোট করে দিন, অথবা YouTube-এ দিয়ে লিংক পেস্ট করুন।`);
    return NextResponse.json({ id: crypto.randomBytes(8).toString('hex') + ext, chunk: CHUNK, parts: Math.ceil(size / CHUNK) });
  }
  if (step === 'finish') {
    const id = String(b.id || '');
    const parts = Number(b.parts) || 0;
    const size = Number(b.size) || 0;
    if (!VIDEO_ID.test(id) || parts < 1 || size < 1) return err('ভুল অনুরোধ');
    const [row] = await prisma.$queryRawUnsafe('SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(data)),0) AS total FROM `Media` WHERE id LIKE ?', id + '~%');
    if (Number(row?.n) !== parts || Number(row?.total) !== size) {
      await deleteVideo('/uploads/' + id);
      return err('ভিডিওর সব অংশ পৌঁছায়নি। আবার আপলোড করুন।', 500);
    }
    const mime = (id.endsWith('.webm') ? 'video/webm' : 'video/mp4') + ';chunked';
    await prisma.media.create({ data: { id, mime, data: Buffer.from(JSON.stringify({ size, chunk: CHUNK, parts })) } });
    return NextResponse.json({ url: '/uploads/' + id, size });
  }
  return err('ভুল অনুরোধ');
}

// one piece: PUT ?id=...&part=n with the raw bytes as body
export async function PUT(req) {
  const q = new URL(req.url).searchParams;
  const id = q.get('id') || '';
  const n = Number(q.get('part'));
  if (!VIDEO_ID.test(id) || !Number.isInteger(n) || n < 0 || n > MAX_VIDEO / CHUNK) return err('ভুল অনুরোধ');
  const buf = Buffer.from(await req.arrayBuffer());
  if (!buf.length || buf.length > CHUNK) return err('অংশের সাইজ ঠিক নয়');
  if (n === 0) {
    const t = sniff(buf);
    const ok = t && (t.ext === '.mp4' || t.ext === '.webm') || (id.endsWith('.mp4') && buf.toString('ascii', 4, 8) === 'ftyp');
    if (!ok) return err('এটি সঠিক MP4/WEBM ভিডিও ফাইল নয়।');
  }
  try {
    await prisma.media.upsert({ where: { id: partId(id, n) }, update: { data: buf }, create: { id: partId(id, n), mime: PART_MIME, data: buf } });
  } catch (e) {
    return err('ডাটাবেসে সেভ হয়নি (' + String(e.message).split('\n').pop() + ')', 500);
  }
  return NextResponse.json({ ok: true });
}

// cancel / failed upload → clean up the pieces
export async function DELETE(req) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (VIDEO_ID.test(id)) await deleteVideo('/uploads/' + id);
  return NextResponse.json({ ok: true });
}
