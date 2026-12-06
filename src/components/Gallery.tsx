'use client';
import { useState } from 'react';
import { API_URL, mediaUrl } from '@/lib/config';
import type { MediaRef } from '@/lib/types';

/** `url`: the file's own signed API path (the owner's page); otherwise the public media link. */
type Item = MediaRef & { url?: string };
const srcOf = (m: Item): string => (m.url ? `${API_URL}${m.url}` : mediaUrl(m.id));
import { ImageIcon, PlayIcon, TelegramIcon } from './icons';

/** Big view plus a strip of thumbnails. Videos play inline. */
export function Gallery({
  media,
  alt,
  sold,
  postUrl,
}: {
  media: Item[];
  alt: string;
  sold: boolean;
  postUrl: string | null;
}) {
  const [index, setIndex] = useState(0);
  // Files the site can't show (videos over Telegram's 20 MB bot limit): open them in the channel.
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const fail = (id: number) => setFailed((s) => new Set(s).add(id));
  const current = media[index];
  if (!current) return null;

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-wood-900 shadow-card">
        {failed.has(current.id) ? (
          <div className="grid size-full place-items-center p-6 text-center text-white">
            <div>
              {current.type === 'video' ? (
                <PlayIcon width={44} height={44} className="mx-auto opacity-70" aria-hidden />
              ) : (
                <ImageIcon width={44} height={44} className="mx-auto opacity-70" aria-hidden />
              )}
              {postUrl && (
                <a href={postUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 font-bold text-wood-800">
                  <TelegramIcon width={18} height={18} className="text-[#229ED9]" /> Kanalda ko&apos;rish
                </a>
              )}
            </div>
          </div>
        ) : current.type === 'photo' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={current.id}
            src={srcOf(current)}
            alt={`${alt} — ${index + 1}-rasm`}
            onError={() => fail(current.id)}
            className={`size-full object-contain ${sold ? 'grayscale-[50%]' : ''}`}
          />
        ) : (
          <video
            key={current.id}
            src={srcOf(current)}
            controls
            playsInline
            preload="metadata"
            onError={() => fail(current.id)}
            className="size-full"
          />
        )}
        {sold && (
          <span className="absolute top-4 left-4 rotate-[-4deg] rounded-xl bg-red-600 px-4 py-2 font-display text-2xl font-bold text-white shadow-lg">
            SOTILDI
          </span>
        )}
        {media.length > 1 && (
          <span className="absolute right-3 bottom-3 rounded-lg bg-black/55 px-2 py-1 text-sm font-semibold text-white">
            {index + 1} / {media.length}
          </span>
        )}
      </div>

      {media.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Rasmlar">
          {media.map((m, i) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${i + 1}-${m.type === 'video' ? 'video' : 'rasm'}`}
              onClick={() => setIndex(i)}
              className={`press relative size-18 shrink-0 overflow-hidden rounded-xl bg-wood-100 ring-offset-2 ring-offset-cream ${
                i === index ? 'ring-3 ring-grass-600' : 'opacity-75 hover:opacity-100'
              }`}
            >
              {failed.has(m.id) ? (
                <span className="grid size-full place-items-center text-wood-500">
                  <PlayIcon />
                </span>
              ) : m.type === 'photo' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={srcOf(m)} alt="" loading="lazy" onError={() => fail(m.id)} className="size-full object-cover" />
              ) : (
                <>
                  <video
                    src={`${srcOf(m)}#t=0.1`}
                    preload="metadata"
                    muted
                    onError={() => fail(m.id)}
                    className="size-full object-cover"
                  />
                  <span className="absolute inset-0 grid place-items-center bg-black/30 text-white">
                    <PlayIcon />
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
