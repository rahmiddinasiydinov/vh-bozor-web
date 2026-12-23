import Link from 'next/link';
import { amount, formatDate, formatPrice, priceNote, shortPrice } from '@/lib/format';
import type { Category, Listing } from '@/lib/types';
import { CoverMedia } from './CoverMedia';
import { PlayIcon } from './icons';
import { btnGreen, surface } from './ui';

/** "Buzoq, Qirg'iz, 5 oylik, 2 ta" or "Beda, 500 kg": what is sold and what the seller said about it. */
export const animalLine = (l: Pick<Listing, 'category' | 'breed' | 'quantity' | 'unit'> & { age?: string | null }, category?: Category) =>
  [category?.name ?? l.category, l.breed, l.age, l.unit || (l.quantity ?? 0) > 1 ? amount(l.quantity, l.unit) : null].filter(Boolean).join(', ');

export const Dot = ({ className = 'bg-grass-700' }: { className?: string }) => (
  <span className={`size-2.5 shrink-0 rounded-full ${className}`} aria-hidden />
);

export const PlayDot = () => (
  <span className="absolute bottom-1.5 left-1.5 grid size-[26px] place-items-center rounded-full bg-white text-ink md:bottom-2.5 md:left-2.5 md:size-8">
    <PlayIcon width={14} height={14} />
  </span>
);

/**
 * The one listing row, used on the home page, in the catalog and in "Mening e'lonlarim":
 * photo, place, price, animal, a line of the description, and the action on the right.
 * Phones get the compact form: small photo, place, price, animal.
 */
export function ListingRow({ listing: l, category, small }: { listing: Listing; category?: Category; small?: boolean }) {
  const sold = l.status === 'sold';
  const note = priceNote(l.quantity, l.pricePerItem, l.unit);
  const animal = animalLine(l, category);

  return (
    <Link
      href={`/elon/${l.id}`}
      className={`${surface} flex items-center gap-3 p-2.5 text-ink max-md:rounded-2xl md:gap-7 md:p-4`}
    >
      <span
        className={`relative block h-[100px] w-[124px] shrink-0 overflow-hidden rounded-[10px] md:h-[150px] md:w-[200px] md:rounded-xl ${
          small ? '' : 'lg:h-[180px] lg:w-[240px]'
        }`}
      >
        <CoverMedia media={l.cover} alt={`${animal}, ${l.district}`} dim={sold} />
        {l.cover?.type === 'video' && <PlayDot />}
      </span>

      <span className="min-w-0 flex-1">
        <span className={`flex items-center gap-1.5 text-sm font-semibold md:gap-2 md:text-base ${sold ? 'text-muted' : 'text-grass-700'}`}>
          <Dot className={sold ? 'bg-muted' : 'bg-grass-700'} />
          <span className="truncate">
            {sold ? 'Sotildi, ' : ''}
            {l.district}
            <span className="max-md:hidden">, {l.regionName} viloyati</span>
          </span>
          {l.isTop && !sold && <span className="rounded-md bg-sun-400 px-1.5 text-[13px] font-bold text-ink">TOP</span>}
        </span>
        <span
          className={`mt-0.5 block truncate text-[19px] leading-tight font-bold tracking-[-0.01em] md:mt-1.5 md:text-[26px] md:tracking-[-0.02em] ${
            sold ? 'text-muted line-through' : ''
          }`}
        >
          {formatPrice(l.price, l.currency)}
        </span>
        <span className="block truncate text-[15px] text-muted md:text-base">
          {animal}
          {note && `, ${note}`}
        </span>
        {l.description && <span className="mt-2 line-clamp-2 max-w-[52ch] max-md:hidden">{l.description}</span>}
      </span>

      <span className="flex shrink-0 items-center gap-5 pr-2 max-md:hidden">
        <span className="text-muted">{formatDate(l.publishedAt)}</span>
        <span className={`${btnGreen} min-h-12!`}>Ko&apos;rish</span>
      </span>
    </Link>
  );
}

export function Rows({ items, categories, small }: { items: Listing[]; categories: Category[]; small?: boolean }) {
  return (
    <ul className="space-y-3 md:space-y-4">
      {items.map((l) => (
        <li key={l.id}>
          <ListingRow listing={l} category={categories.find((c) => c.slug === l.category)} small={small} />
        </li>
      ))}
    </ul>
  );
}

/** Small photo card, for "O'xshash e'lonlar". */
export function ListingCard({ listing: l, category }: { listing: Listing; category?: Category }) {
  const animal = animalLine(l, category);
  return (
    <Link href={`/elon/${l.id}`} className="block text-ink">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-xl">
        <CoverMedia media={l.cover} alt={`${animal}, ${l.district}`} dim={l.status === 'sold'} />
        {l.cover?.type === 'video' && <PlayDot />}
      </span>
      <span className="mt-2.5 block text-[19px] leading-tight font-bold">{shortPrice(l.price, l.currency)}</span>
      <span className="block truncate">{animal}</span>
      <span className="block truncate text-[15px] text-muted">
        {l.district}, {formatDate(l.publishedAt)}
      </span>
    </Link>
  );
}

export function RowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3 md:space-y-4" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-[122px] animate-pulse rounded-2xl bg-wood-100 md:h-[184px] md:rounded-[20px]" />
      ))}
    </div>
  );
}

/** Previous / next under a list. */
export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  const ghost = 'press inline-flex min-h-12 items-center rounded-xl border-[1.5px] border-wood-800 px-5 font-semibold text-wood-800';
  return (
    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Sahifalar">
      {page > 1 && (
        <Link href={href(page - 1)} className={ghost}>
          Oldingi
        </Link>
      )}
      <span className="px-2 text-muted">
        {page} / {pages}
      </span>
      {page < pages && (
        <Link href={href(page + 1)} className={`${btnGreen} min-h-12!`}>
          Keyingi
        </Link>
      )}
    </nav>
  );
}
