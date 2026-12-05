'use client';
import { useEffect, useRef, useState } from 'react';
import { mediaUrl } from '@/lib/config';
import type { MediaRef } from '@/lib/types';
import { PlayIcon } from './icons';

/**
 * A card's cover. Some files can't be shown on the site (Telegram lets bots download only up to
 * 20 MB, so big videos sent in the bot fail); then the animal's emoji stands in.
 */
export function CoverMedia({
  media,
  alt,
  emoji,
  dim,
}: {
  media: MediaRef | null;
  alt: string;
  emoji: string;
  dim?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // A file that failed before React hydrated never fires onError; check once on mount.
  useEffect(() => {
    const broken = (img.current?.complete && img.current.naturalWidth === 0) || Boolean(video.current?.error);
    if (broken) setFailed(true);
  }, []);

  if (!media || failed) {
    return (
      <div className="grid size-full place-items-center bg-wood-100 pb-[35%]">
        <span className="flex flex-col items-center gap-1 text-5xl">
          {emoji}
          {media?.type === 'video' && (
            <span className="flex items-center gap-1 text-xs font-bold text-wood-500">
              <PlayIcon width={12} height={12} /> Video Telegramda
            </span>
          )}
        </span>
      </div>
    );
  }
  if (media.type === 'photo') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        ref={img}
        src={mediaUrl(media.id)}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`size-full object-cover ${dim ? 'grayscale-[60%]' : ''}`}
      />
    );
  }
  return (
    <video
      ref={video}
      src={`${mediaUrl(media.id)}#t=0.1`}
      preload="metadata"
      muted
      playsInline
      onError={() => setFailed(true)}
      className="size-full object-cover"
    />
  );
}
