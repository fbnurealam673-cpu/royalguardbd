import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdmin } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PAGE = 60;
const UUID = /^[0-9a-f-]{36}$/i;

// Applicant files (CV / extra) for the admin, WITHOUT loading the file bytes.
//   ?page=N           → newest first, for Media Library → Applicant files
//   ?ids=a,b          → just these files (used inside an inquiry)
export async function GET(req) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const ids = (sp.get('ids') || '').split(',').filter((x) => UUID.test(x)).slice(0, 10);
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
  try {
    let rows;
    if (sp.has('ids')) {
      if (!ids.length) return NextResponse.json({ items: [], more: false, page: 1 });
      rows = await prisma.$queryRawUnsafe(`SELECT id, name, mime, kind, applicant, job, inquiryId, createdAt, LENGTH(data) AS size FROM \`JobFile\` WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids);
      rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    } else {
      rows = await prisma.$queryRawUnsafe(`SELECT id, name, mime, kind, applicant, job, inquiryId, createdAt, LENGTH(data) AS size FROM \`JobFile\` ORDER BY createdAt DESC, id DESC LIMIT ${PAGE + 1} OFFSET ${(page - 1) * PAGE}`);
    }
    const more = !sp.has('ids') && rows.length > PAGE;
    const items = rows.slice(0, PAGE).map((r) => ({
      id: r.id, name: r.name, mime: r.mime, kind: r.kind, applicant: r.applicant, job: r.job,
      inquiryId: r.inquiryId == null ? null : Number(r.inquiryId), size: Number(r.size), createdAt: r.createdAt,
      url: '/api/admin/cv/' + r.id,
    }));
    return NextResponse.json({ items, more, page });
  } catch (e) {
    return NextResponse.json({ error: 'ফাইল লোড হয়নি — `npx prisma db push` চালিয়ে JobFile টেবিল আপডেট করুন। (' + String(e.message).split('\n').pop() + ')' }, { status: 500 });
  }
}
