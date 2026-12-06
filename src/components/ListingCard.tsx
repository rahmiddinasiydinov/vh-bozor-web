import Link from 'next/link';
import { CoverMedia } from './CoverMedia';
import { formatDate, priceNote, shortPrice } from '@/lib/format';
import type { Category, Listing } from '@/lib/types';
import { ImageIcon, PinIcon, PlayIcon } from './icons';

/** One listing in a grid: cover, price, animal, place. */
export function ListingCard({ listing: l, category }: { listing: Listing; category?: Category }) {
  const sold = l.status === 'sold';
  const facts = [l.breed, l.age, l.weight, l.quantity && l.quantity > 1 ? `${l.quantity} ta` : null].filter(Boolean);
  const note = priceNote(l.quantity, l.pricePerItem);

  return (
    <Link
      href={`/elon/${l.id}`}
      className="lift group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl bg-wood-200 shadow-card focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sun-400"
    >
      {/* the photo fills the whole card */}
      <div className="absolute inset-0 -z-10 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none">
        <CoverMedia
          media={l.cover}
          alt={`${category?.name ?? l.category}, ${l.district}`}
          emoji={category?.emoji ?? '🐾'}
          dim={sold}
        />
      </div>
      {/* dark fade under the text, clear at the top */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-gradient-to-t from-black/90 via-black/55 to-transparent" aria-hidden />

      <div className="absolute inset-x-2.5 top-2.5 flex items-start gap-1.5">
        <span
          className="grid size-8 place-items-center rounded-lg bg-white/95 text-lg shadow-sm"
          role="img"
          aria-label={category?.name ?? l.category}
          title={category?.name ?? l.category}
        >
          {category?.emoji ?? '🐾'}
        </span>
        {l.isTop && !sold && (
          <span className="grid h-8 place-items-center rounded-lg bg-sun-400 px-2 text-[13px] font-bold text-wood-900 shadow-sm">TOP</span>
        )}
        <span className="ml-auto flex flex-col items-end gap-1.5">
          {sold && <span className="rounded-lg bg-red-600 px-2 py-1 text-[13px] font-bold text-white shadow-sm">Sotildi</span>}
          {l.media.length > 1 && (
            <span className="flex items-center gap-1 rounded-md bg-black/55 px-1.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
              {l.media.some((m) => m.type === 'video') ? <PlayIcon width={12} height={12} /> : <ImageIcon width={12} height={12} />}
              {l.media.length}
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-col gap-1 p-3.5 text-white max-sm:items-center max-sm:text-center [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]">
        <p className="font-display text-xl leading-tight font-semibold sm:text-2xl">
          <span className={sold ? 'text-white/60 line-through' : 'text-sun-300'}>{shortPrice(l.price, l.currency)}</span>
          {note && <span className="ml-1.5 align-middle font-sans text-xs font-semibold text-white/75">{note}</span>}
        </p>
        {facts.length > 0 && <p className="line-clamp-1 text-[15px] font-semibold">{facts.join(' · ')}</p>}
        {l.description && <p className="line-clamp-2 text-sm leading-snug text-white/80">{l.description}</p>}
        <div className="mt-1 flex items-center justify-between gap-2 text-[13px] text-white/75 max-sm:max-w-full max-sm:flex-col max-sm:gap-0.5">
          <span className="flex min-w-0 items-center gap-1">
            <PinIcon width={14} height={14} className="shrink-0" />
            <span className="truncate">
              {l.regionName}, {l.district}
            </span>
          </span>
          <span className="shrink-0">{formatDate(l.publishedAt)}</span>
        </div>
      </div>
    </Link>
  );
}

export function CardsSkeleton() {
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-wood-100" />
      ))}
    </div>
  );
}
