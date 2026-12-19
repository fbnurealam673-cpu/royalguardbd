import { prisma } from './prisma';
import { channelVideos, ytId } from './youtube';

export const isVideoFile = (u) => /^\/uploads\//.test(u || '') || /\.(mp4|webm)(\?|#|$)/i.test(u || '');

export async function ytSettings() {
  const rows = await prisma.setting.findMany({ where: { key: { in: ['ytChannel', 'ytChannelId', 'ytCount', 'ytNoShorts'] } } }).catch(() => []);
  const o = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { channel: o.ytChannel || '', channelId: o.ytChannelId || '', count: Number(o.ytCount) || 12, noShorts: o.ytNoShorts !== '0' };
}

// Client stories for the site: the ones added in admin first (by Order), then the channel's newest videos.
// Empty list = nothing set up yet, so the page keeps its old built-in videos.
export async function getStoryItems() {
  const [rows, yt] = await Promise.all([
    prisma.story.findMany({ where: { active: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }] }).catch(() => []),
    ytSettings(),
  ]);
  const items = [];
  const seen = new Set();
  for (const s of rows) {
    if (!s.videoUrl) continue;
    if (isVideoFile(s.videoUrl)) {
      items.push({ title: s.title, text: '', link: s.videoUrl, video: s.videoUrl, image: s.thumb || '' });
      continue;
    }
    const id = ytId(s.videoUrl);
    if (id) seen.add(id);
    items.push({ title: s.title, text: '', link: s.videoUrl, image: s.thumb || (id ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : '') });
  }
  if (yt.channelId) {
    for (const v of await channelVideos(yt.channelId, { limit: yt.count, noShorts: yt.noShorts })) {
      if (seen.has(v.id)) continue;
      seen.add(v.id);
      items.push({ title: v.title, text: '', link: `https://youtu.be/${v.id}`, image: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg` });
    }
  }
  return items;
}

// put the live list into the home page's "stories" block
export function withStories(blocks, items) {
  if (!Array.isArray(blocks) || !items?.length) return blocks;
  return blocks.map((b) => (b?.id === 'stories' ? { ...b, items } : b));
}
