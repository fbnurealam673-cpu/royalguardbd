import { prisma } from '@/lib/prisma';
import { getAdmin } from '@/lib/auth';

export async function GET(_req, { params }) {
  if (!(await getAdmin())) return new Response('Unauthorized', { status: 401 });
  const f = await prisma.jobFile.findUnique({ where: { id: params.id } });
  if (!f) return new Response('Not found', { status: 404 });
  return new Response(f.data, { headers: { 'Content-Type': f.mime, 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'Cache-Control': 'private, no-store' } });
}
