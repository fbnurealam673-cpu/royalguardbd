'use client';
import { useState } from 'react';
import { Play } from 'lucide-react';
import SafeImg from './SafeImg';

export function youtubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

// Click-to-play: the YouTube player only loads after a click (faster page, better privacy)
export default function StoryCard({ story }) {
  const [play, setPlay] = useState(false);
  const id = youtubeId(story.videoUrl);
  const thumb = story.thumb || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '');
  return (
    <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-video bg-slate-900">
        {play && id ? (
          <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={story.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <button type="button" onClick={() => (id ? setPlay(true) : window.open(story.videoUrl, '_blank', 'noopener'))} aria-label={`Play video: ${story.title}`} className="group absolute inset-0">
            <SafeImg src={thumb} alt={story.thumbAlt || story.title} loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/35"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg"><Play size={22} fill="currentColor" /></span></span>
          </button>
        )}
      </div>
      <figcaption className="p-3 text-sm font-medium">{story.title}</figcaption>
    </figure>
  );
}
