'use client';
import { Avatar } from '@/components/Avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { CoverMedia } from '@/components/CoverMedia';
import { PinIcon, PlusIcon, TelegramIcon } from '@/components/icons';
import { useAuth } from '@/lib/auth';
import { BOT_URL } from '@/lib/config';
import { formatDate, shortPrice } from '@/lib/format';
import type { Category, Me } from '@/lib/types';
import { STATUS } from './status';


export function Cabinet({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { me, logout } = useAuth();

  useEffect(() => {
    if (me === null) router.replace('/kirish?next=/kabinet');
  }, [me, router]);

  if (!me) return <div className="h-64 animate-pulse rounded-3xl bg-wood-100" aria-label="Yuklanmoqda" />;
  const { user, listings } = me;

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 max-sm:flex-col max-sm:text-center">
        <Avatar user={user} className="size-14 rounded-2xl font-display text-2xl" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-2xl font-semibold text-wood-800">{user.firstName ?? 'Foydalanuvchi'}</h1>
          <p className="text-wood-500">
            {user.username ? `@${user.username}` : `ID ${user.id}`}
            {user.phone && ` · ${user.phone}`}
          </p>
        </div>
        <button onClick={logout} className="rounded-lg px-3 py-2 font-bold text-wood-500 hover:bg-wood-100 hover:text-wood-700">
          Chiqish
        </button>
      </div>

      {!user.registered && (
        <div className="mt-6 rounded-2xl border border-sun-400 bg-sun-200/60 p-5 max-sm:text-center">
          <p className="font-bold text-wood-800">Botda ro&apos;yxatdan o&apos;ting</p>
          <a
            href={BOT_URL}
            target="_blank"
            rel="noreferrer"
            className="press mt-3 inline-flex items-center gap-2 rounded-xl bg-[#229ED9] px-4 py-2.5 font-bold text-white"
          >
            <TelegramIcon width={18} height={18} /> Botni ochish
          </a>
        </div>
      )}

      <div className="mt-10 flex items-center justify-between gap-4 max-sm:flex-col">
        <h2 className="max-sm:text-center font-display text-2xl font-semibold text-wood-800">Mening e&apos;lonlarim</h2>
        <Link
          href="/elon-berish"
          className="press flex items-center gap-1.5 rounded-xl bg-sun-400 px-4 py-2.5 font-bold text-wood-900 hover:bg-sun-300"
        >
          <PlusIcon width={18} height={18} strokeWidth={2.6} /> Yangi e&apos;lon
        </Link>
      </div>

      {listings.length === 0 ? (
        <p className="mt-6 rounded-2xl border-2 border-dashed border-wood-200 p-10 text-center text-wood-600">
          Hali e&apos;lon bermagansiz.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <OwnListing key={l.id} listing={l} category={categories.find((c) => c.slug === l.category)} />
          ))}
        </ul>
      )}
    </>
  );
}

/** A clean card that opens the listing's own page, where the actions are. */
function OwnListing({ listing: l, category }: { listing: Me['listings'][number]; category?: Category }) {
  const status = STATUS[l.status];
  const facts = [l.breed, l.quantity && l.quantity > 1 ? `${l.quantity} ta` : null].filter(Boolean);
  const note = l.deleteRequested ? "🗑 O'chirish so'ralgan" : l.hidden ? '🙈 Yashirin' : l.editWaiting ? '✏️ Tahrir tekshirilmoqda' : null;

  return (
    <li>
      <Link
        href={`/kabinet/elon/${l.id}`}
        className="lift group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-wood-200 shadow-card focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-sun-400"
      >
        <div className={`absolute inset-0 -z-10 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none ${l.hidden ? 'opacity-50' : ''}`}>
          <CoverMedia
            media={l.cover}
            alt={`${category?.name ?? l.category}, ${l.district}`}
            emoji={category?.emoji ?? '🐾'}
            dim={l.status === 'sold'}
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-black/85 via-black/45 to-transparent" aria-hidden />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start gap-1.5">
          <span
            className="grid size-8 place-items-center rounded-lg bg-white/95 text-lg shadow-sm"
            role="img"
            aria-label={category?.name ?? l.category}
            title={category?.name ?? l.category}
          >
            {category?.emoji ?? '🐾'}
          </span>
          <span className={`rounded-lg px-2 py-1 text-[13px] font-bold shadow-sm ${status.tone}`}>{status.label}</span>
          {note && (
            <span className="ml-auto rounded-lg bg-black/65 px-2 py-1 text-[13px] font-bold text-white shadow-sm backdrop-blur-sm">{note}</span>
          )}
        </div>
        <div className="flex flex-col p-3.5 text-white max-sm:items-center max-sm:text-center [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]">
          <p className="font-display text-xl leading-tight font-semibold">
            <span className={l.status === 'sold' ? 'text-white/60 line-through' : 'text-sun-300'}>{shortPrice(l.price, l.currency)}</span>
          </p>
          {facts.length > 0 && <p className="line-clamp-1 text-sm font-semibold">{facts.join(' · ')}</p>}
          <div className="mt-1 flex items-center justify-between gap-2 text-[13px] text-white/80 max-sm:max-w-full max-sm:flex-col max-sm:gap-0.5">
            <span className="flex min-w-0 items-center gap-1">
              <PinIcon width={14} height={14} className="shrink-0" />
              <span className="truncate">{l.district}</span>
            </span>
            <span className="shrink-0">
              #{l.id} · {formatDate(l.createdAt)}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
