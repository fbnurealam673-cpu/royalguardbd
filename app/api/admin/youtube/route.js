import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resolveChannelId, channelVideos } from '@/lib/youtube';
import { ytSettings } from '@/lib/stories';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const set = (key, value) => prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } });

// current channel + its newest videos (fresh, so the admin sees what the site will show)
export async function GET() {
  const s = await ytSettings();
  const videos = s.channelId ? await channelVideos(s.channelId, { limit: s.count, noShorts: s.noShorts, fresh: true }) : [];
  return NextResponse.json({ ...s, videos });
}

export async function PUT(req) {
  const b = await req.json().catch(() => ({}));
  const channel = String(b.channel || '').trim();
  const count = String(Math.min(15, Math.max(1, Math.round(Number(b.count) || 12))));
  const noShorts = b.noShorts === false ? '0' : '1';
  if (!channel) return NextResponse.json({ error: 'চ্যানেলের লিংক দিন।' }, { status: 400 });
  let channelId = '';
  try { channelId = await resolveChannelId(channel); } catch {}
  if (!channelId) {
    return NextResponse.json({ error: 'চ্যানেল খুঁজে পাওয়া যায়নি। চ্যানেলের লিংক এভাবে দিন: https://www.youtube.com/@আপনার-চ্যানেল — না হলে YouTube Studio → Settings → Channel → Advanced settings থেকে "Channel ID" (UC দিয়ে শুরু) কপি করে দিন।' }, { status: 400 });
  }
  const videos = await channelVideos(channelId, { limit: Number(count), noShorts: noShorts === '1', fresh: true });
  await Promise.all([set('ytChannel', channel), set('ytChannelId', channelId), set('ytCount', count), set('ytNoShorts', noShorts)]);
  return NextResponse.json({ channel, channelId, count: Number(count), noShorts: noShorts === '1', videos });
}

// turn the channel off (videos added by hand stay)
export async function DELETE() {
  await prisma.setting.deleteMany({ where: { key: { in: ['ytChannel', 'ytChannelId', 'ytCount', 'ytNoShorts'] } } });
  return NextResponse.json({ ok: true });
}
