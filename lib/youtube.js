// YouTube channel → latest videos, with no API key.
// The channel's public RSS feed lists its newest 15 uploads; we cache it for 30 minutes.

export function ytId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'en-US,en;q=0.9', Cookie: 'CONSENT=YES+1' };

// Accepts: UC... id, youtube.com/channel/UC..., youtube.com/@handle, @handle, /c/name, /user/name
export async function resolveChannelId(input) {
  const s = String(input || '').trim();
  if (!s) return '';
  const direct = s.match(/(UC[A-Za-z0-9_-]{22})/);
  if (direct && (/^UC/.test(s) || /\/channel\//.test(s))) return direct[1];
  let url = s;
  if (/^@/.test(s)) url = 'https://www.youtube.com/' + s;
  else if (!/^https?:\/\//i.test(s)) url = 'https://www.youtube.com/' + s.replace(/^\/+/, '');
  if (!/^https?:\/\/(www\.|m\.)?youtube\.com\//i.test(url)) return '';
  const r = await fetch(url.replace('://m.', '://www.'), { headers: UA, cache: 'no-store' });
  if (!r.ok) return '';
  const html = await r.text();
  const m = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[A-Za-z0-9_-]{22})"/)
    || html.match(/"externalId":"(UC[A-Za-z0-9_-]{22})"/)
    || html.match(/<meta itemprop="(?:identifier|channelId)" content="(UC[A-Za-z0-9_-]{22})"/)
    || html.match(/"browseId":"(UC[A-Za-z0-9_-]{22})"/);
  return m ? m[1] : '';
}

const decode = (t) => String(t || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');

// newest first; fresh=true skips the 30-minute cache (used when the admin saves the channel)
export async function channelVideos(channelId, { limit = 12, noShorts = true, fresh = false } = {}) {
  if (!/^UC[A-Za-z0-9_-]{22}$/.test(channelId || '')) return [];
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, fresh ? { cache: 'no-store' } : { next: { revalidate: 1800 } });
    if (!r.ok) return [];
    const xml = await r.text();
    const out = [];
    for (const e of xml.split('<entry>').slice(1)) {
      const id = (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
      if (!id) continue;
      const link = (e.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || '';
      if (noShorts && link.includes('/shorts/')) continue;
      out.push({ id, title: decode((e.match(/<title>([\s\S]*?)<\/title>/) || [])[1]), published: (e.match(/<published>([^<]+)<\/published>/) || [])[1] || '' });
    }
    return out.slice(0, Math.max(1, Math.min(15, limit)));
  } catch {
    return [];
  }
}
