import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdmin } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// only PDFs and images can be opened in the browser tab; DOCX is always downloaded
const VIEWABLE = ['application/pdf', 'image/jpeg', 'image/png'];

// GET /api/admin/cv/<id>           → download the applicant's file
// GET /api/admin/cv/<id>?view=1    → open it in the browser (PDF / photo)
export async function GET(req, { params }) {
  if (!(await getAdmin())) return new Response('Unauthorized', { status: 401 });
  const f = await prisma.jobFile.findUnique({ where: { id: String(params.id) } });
  if (!f) return new Response('File not found', { status: 404 });
  const view = new URL(req.url).searchParams.get('view') === '1' && VIEWABLE.includes(f.mime);
  return new Response(f.data, {
    headers: {
      'Content-Type': f.mime,
      'Content-Length': String(f.data.length),
      'Content-Disposition': `${view ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      // applicant files are untrusted: never let one run scripts on the admin's session
      // (Chrome refuses to show a PDF inside a sandbox, so PDFs open in its own PDF viewer instead)
      ...(f.mime === 'application/pdf' && view ? {} : { 'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox" }),
    },
  });
}

export async function DELETE(_req, { params }) {
  if (!(await getAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await prisma.jobFile.delete({ where: { id: String(params.id) } }).catch(() => {});
  return NextResponse.json({ ok: true });
}
