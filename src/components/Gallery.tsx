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
      <div className="relative aspect-[4/3] overflow-hidden bg-deep max-md:-mx-4 md:rounded-[20px]">
        {failed.has(current.id) ? (
          <div className="grid size-full place-items-center p-6 text-center text-white">
            <div>
              {current.type === 'video' ? (
                <PlayIcon width={44} height={44} className="mx-auto opacity-70" aria-hidden />
              ) : (
                <ImageIcon width={44} height={44} className="mx-auto opacity-70" aria-hidden />
              )}
              {postUrl && (
                <a href={postUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-ink">
                  <TelegramIcon width={18} height={18} /> Kanalda ko&apos;rish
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
          <span className="absolute bottom-3 left-3 rounded-lg bg-white px-2.5 py-1 text-sm font-semibold text-ink">Sotildi</span>
        )}
        {media.length > 1 && (
          <span className="absolute right-3 bottom-3 rounded-lg bg-white px-2.5 py-1 text-sm font-semibold text-ink">
            {index + 1} / {media.length}
          </span>
        )}
      </div>

      {media.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto p-1" role="tablist" aria-label="Rasmlar">
          {media.map((m, i) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${i + 1}-${m.type === 'video' ? 'video' : 'rasm'}`}
              onClick={() => setIndex(i)}
              className={`press relative h-[62px] w-20 shrink-0 overflow-hidden rounded-lg bg-wood-100 ring-offset-2 ring-offset-cream md:h-[72px] md:w-24 ${
                i === index ? 'ring-3 ring-grass-700' : ''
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
                  <span className="absolute bottom-1 left-1 grid size-6 place-items-center rounded-full bg-white text-ink">
                    <PlayIcon width={12} height={12} />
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
