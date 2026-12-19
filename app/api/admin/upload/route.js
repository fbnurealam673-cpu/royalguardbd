import { NextResponse } from 'next/server';
import path from 'path';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import { sniff } from '@/lib/media';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Vercel rejects request bodies above 4.5 MB, so stay safely under it
const MAX = 4 * 1024 * 1024;
const BAD_DB = 'আপলোড সেভ হয়নি — `npx prisma db push` চালিয়ে Media টেবিল বানান। ';

export async function POST(req) {
  let form;
  try { form = await req.formData(); } catch { return NextResponse.json({ error: 'ফাইল পড়া যায়নি' }, { status: 400 }); }
  const file = form.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'কোনো ফাইল নেই' }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > MAX) return NextResponse.json({ error: 'ফাইল ৪ MB এর বেশি। ছোট ফাইল দিন (ভিডিও হলে লিংক পেস্ট করুন)।' }, { status: 413 });

  // the real file content decides the type — a text/exe file renamed to .jpg is refused instead of becoming a broken image
  const nameExt = path.extname(file.name || '').toLowerCase();
  let real = sniff(buf);
  if (!real && nameExt === '.mp4' && buf.toString('ascii', 4, 8) === 'ftyp') real = { ext: '.mp4', mime: 'video/mp4' }; // other mp4 brands
  if (!real) return NextResponse.json({ error: 'এটি সঠিক ছবি/ভিডিও ফাইল নয় (JPG, PNG, WEBP, GIF, AVIF, SVG, MP4, WEBM)। অন্য ফাইল দিন।' }, { status: 400 });
  const { ext, mime } = real;

  const id = crypto.randomBytes(8).toString('hex') + ext;
  try {
    await prisma.media.create({ data: { id, mime, data: buf } });
    // read it back so we never hand out a URL for a file that did not really save
    const [row] = await prisma.$queryRawUnsafe('SELECT LENGTH(data) AS size FROM `Media` WHERE id = ?', id);
    if (!row || Number(row.size) !== buf.length) {
      await prisma.media.delete({ where: { id } }).catch(() => {});
      return NextResponse.json({ error: 'ছবি পুরোপুরি সেভ হয়নি (database সীমা)। ছোট ছবি দিয়ে আবার চেষ্টা করুন।' }, { status: 500 });
    }
  } catch (e) {
    return NextResponse.json({ error: BAD_DB + '(' + String(e.message).split('\n').pop() + ')' }, { status: 500 });
  }
  return NextResponse.json({ url: '/uploads/' + id, id, mime, size: buf.length });
}
