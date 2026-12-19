import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { limited, ip } from '@/lib/limit';
import { questions } from '@/lib/jobs';

// file type is checked by its first bytes, not by the name the browser sends
const TYPES = { pdf: ['25504446', 'application/pdf'], docx: ['504b0304', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], jpg: ['ffd8ff', 'image/jpeg'], jpeg: ['ffd8ff', 'image/jpeg'], png: ['89504e47', 'image/png'] };
export const runtime = 'nodejs';
export const maxDuration = 30; // seconds — room to save two files to the database

const bad = (error, status = 400) => NextResponse.json({ error }, { status });
// Vercel rejects any request or response body over 4.5 MB, so CV + extra file together must stay
// under 4 MB — that way the upload goes through AND the admin can always download the file again
const MAX = 4 * 1024 * 1024;

async function read(file, allowed) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!allowed.includes(ext) || file.size > MAX) return null;
  const data = Buffer.from(await file.arrayBuffer());
  return data.toString('hex', 0, 4).startsWith(TYPES[ext][0]) ? { name: file.name.slice(-120), mime: TYPES[ext][1], data } : null;
}

export async function POST(req) {
  if (limited('apply:' + ip(req), 5)) return bad('Too many requests. Try again in a few minutes.', 429);
  let f;
  try { f = await req.formData(); } catch { return bad('Invalid request'); }
  const v = (k) => String(f.get(k) || '').trim().slice(0, 3000);
  const job = await prisma.job.findFirst({ where: { slug: v('slug'), active: true } });
  if (!job) return bad('This position is closed.');
  if (v('name').length < 2 || !/^[0-9+\-\s()]{6,20}$/.test(v('phone')) || !/^\S+@\S+\.\S+$/.test(v('email'))) return bad('Check your name, mobile number and email.');
  const links = v('links').split(/\s+/).filter(Boolean);
  if (!links.length || links.length > 3 || links.some((l) => !l.startsWith('https://'))) return bad('Add 1 to 3 portfolio links starting with https://');
  const answers = [];
  for (const [i, q] of questions(job.questions).entries()) {
    const a = f.getAll(`q${i}`).join(', ').slice(0, 300);
    if (!a) return bad(`Please answer: ${q.label}`);
    answers.push(`${q.label}: ${a}`);
  }
  const cv = f.get('cv')?.size ? await read(f.get('cv'), ['pdf', 'docx']) : null;
  if (!cv) return bad('CV must be a PDF or DOCX up to 4 MB.');
  const extra = f.get('extra')?.size ? await read(f.get('extra'), Object.keys(TYPES)) : null;
  if (f.get('extra')?.size && !extra) return bad('Extra file must be PDF, DOCX, JPG or PNG up to 4 MB.');
  if (cv.data.length + (extra ? extra.data.length : 0) > MAX) return bad('CV and extra file together must be under 4 MB.');
  // files are saved privately (JobFile) with the applicant's name, so the admin finds them in
  // Media Library → Applicant files and inside the inquiry, and can view or download them
  const meta = { applicant: v('name').slice(0, 120), job: job.title.slice(0, 190) };
  try {
    // all-or-nothing: if any step fails, no half-saved files or applications are left behind
    await prisma.$transaction(async (tx) => {
      const files = [];
      for (const [kind, file] of [['cv', cv], ['extra', extra]]) {
        if (file) files.push(await tx.jobFile.create({ data: { ...file, ...meta, kind }, select: { id: true } }));
      }
      const inquiry = await tx.inquiry.create({ data: {
        type: 'career', name: meta.applicant, phone: v('phone').slice(0, 20), email: v('email').slice(0, 150), subject: meta.job,
        message: [`Area: ${v('area')}`, ...answers, `Portfolio: ${links.join(' ')}`, `CV: /api/admin/cv/${files[0].id}`, files[1] && `Extra: /api/admin/cv/${files[1].id}`, v('note')].filter(Boolean).join('\n'),
      } });
      await tx.jobFile.updateMany({ where: { id: { in: files.map((x) => x.id) } }, data: { inquiryId: inquiry.id } });
    }, { maxWait: 10000, timeout: 25000 });
  } catch (e) {
    // full details go to Vercel → Logs; the applicant only sees a plain message
    console.error('[apply] could not save application:', e);
    return bad('Sorry, we could not save your application right now. Please try again in a few minutes or contact us by phone.', 500);
  }
  return NextResponse.json({ ok: true });
}
