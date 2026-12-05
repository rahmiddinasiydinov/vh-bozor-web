'use client';
import { Avatar } from '@/components/Avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CoverMedia } from '@/components/CoverMedia';
import { PinIcon, PlusIcon, TelegramIcon } from '@/components/icons';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { BOT_URL } from '@/lib/config';
import { formatDate, shortPrice } from '@/lib/format';
import type { Category, Me, OwnStatus } from '@/lib/types';

const STATUS: Record<OwnStatus, { label: string; tone: string }> = {
  pending: { label: '⏳ Tekshirilmoqda', tone: 'bg-sun-200 text-wood-800' },
  approved: { label: '✅ Sotuvda', tone: 'bg-grass-50 text-grass-800' },
  rejected: { label: '❌ Rad etilgan', tone: 'bg-red-50 text-red-700' },
  sold: { label: '🔴 Sotildi', tone: 'bg-wood-100 text-wood-700' },
  withdrawn: { label: '↩️ Qaytarib olingan', tone: 'bg-wood-50 text-wood-500' },
};

export function Cabinet({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { me, logout, refresh } = useAuth();

  useEffect(() => {
    if (me === null) router.replace('/kirish?next=/kabinet');
  }, [me, router]);

  if (!me) return <div className="h-64 animate-pulse rounded-3xl bg-wood-100" aria-label="Yuklanmoqda" />;
  const { user, listings } = me;

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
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
        <div className="mt-6 rounded-2xl border border-sun-400 bg-sun-200/60 p-5">
          <p className="font-bold text-wood-800">E&apos;lon berish uchun botda ro&apos;yxatdan o&apos;ting</p>
          <p className="mt-1 text-wood-700">
            Botda /start bosib, telefon raqamingizni yuboring. Keyin shu sahifani yangilang.
          </p>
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

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-wood-800">Mening e&apos;lonlarim</h2>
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
            <OwnListing key={l.id} listing={l} category={categories.find((c) => c.slug === l.category)} onChange={refresh} />
          ))}
        </ul>
      )}
    </>
  );
}

type Action = 'sold' | 'withdraw' | 'hide' | 'show';

const btn = 'rounded-lg px-3 py-2 text-sm font-bold';

function OwnListing({
  listing: l,
  category,
  onChange,
}: {
  listing: Me['listings'][number];
  category?: Category;
  onChange: () => Promise<void>;
}) {
  const [confirm, setConfirm] = useState<'sold' | 'withdraw' | null>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const status = STATUS[l.status];
  const onSite = l.status === 'approved' || l.status === 'sold';
  const facts = [l.breed, l.quantity && l.quantity > 1 ? `${l.quantity} ta` : null].filter(Boolean);

  const act = async (action: Action) => {
    setBusy(action);
    setError(null);
    try {
      await apiFetch(`/api/my/listings/${l.id}/${action}`, { method: 'POST' });
      await onChange();
    } catch (err) {
      setError(err instanceof RequestError ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-wood-100 bg-white shadow-card">
      {/* Same look as the catalog cards: photo with a dark fade and the price on it. */}
      <div className="relative isolate aspect-[4/3] overflow-hidden bg-wood-200">
        <div className={`absolute inset-0 -z-10 ${l.hidden ? 'opacity-50' : ''}`}>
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
          {l.hidden && (
            <span className="ml-auto rounded-lg bg-black/65 px-2 py-1 text-[13px] font-bold text-white shadow-sm backdrop-blur-sm">
              🙈 Yashirin
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-3.5 text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.35)]">
          <p className="font-display text-xl leading-tight font-semibold">
            <span className={l.status === 'sold' ? 'text-white/60 line-through' : 'text-sun-300'}>
              {shortPrice(l.price, l.currency)}
            </span>
          </p>
          {facts.length > 0 && <p className="line-clamp-1 text-sm font-semibold">{facts.join(' · ')}</p>}
          <div className="mt-1 flex items-center justify-between gap-2 text-[13px] text-white/80">
            <span className="flex min-w-0 items-center gap-1">
              <PinIcon width={14} height={14} className="shrink-0" />
              <span className="truncate">{l.district}</span>
            </span>
            <span className="shrink-0">
              #{l.id} · {formatDate(l.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        {l.editWaiting && <p className="text-sm font-semibold text-wood-500">✏️ Tahrir tekshirilmoqda</p>}
        {l.hidden && <p className="text-sm text-wood-500">Saytda ko&apos;rinmaydi. Kanaldagi post o&apos;zgarmagan.</p>}
        {l.rejectReason && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">Sabab: {l.rejectReason}</p>}

        {confirm ? (
          <div className="mt-auto rounded-lg bg-sun-200/70 p-2.5 text-sm font-semibold text-wood-800">
            {confirm === 'sold' ? "Sotildi deb belgilansinmi? Kanaldagi post ham o'zgaradi." : "E'lon qaytarib olinsinmi?"}
            <div className="mt-2 flex gap-2">
              <button disabled={!!busy} onClick={() => act(confirm)} className="rounded-md bg-wood-800 px-3 py-1.5 font-bold text-white disabled:opacity-50">
                {busy ? '…' : 'Ha'}
              </button>
              <button disabled={!!busy} onClick={() => setConfirm(null)} className="rounded-md px-2 py-1.5 font-bold text-wood-600">
                Yo&apos;q
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-auto flex flex-wrap gap-2">
            {onSite && !l.hidden && (
              <Link href={`/elon/${l.id}`} className={`${btn} bg-wood-50 text-wood-700 hover:bg-wood-100`}>
                Saytda
              </Link>
            )}
            {l.postUrl && (
              <a href={l.postUrl} target="_blank" rel="noreferrer" className={`${btn} bg-wood-50 text-wood-700 hover:bg-wood-100`}>
                Kanalda
              </a>
            )}
            {onSite && (
              // Undone with one tap, so no "are you sure".
              <button
                disabled={!!busy}
                onClick={() => act(l.hidden ? 'show' : 'hide')}
                className={`${btn} bg-wood-50 text-wood-700 hover:bg-wood-100 disabled:opacity-50`}
              >
                {busy === 'hide' || busy === 'show' ? '…' : l.hidden ? "👁 Ko'rsatish" : '🙈 Yashirish'}
              </button>
            )}
            {l.status === 'approved' && (
              <button onClick={() => setConfirm('sold')} className={`${btn} bg-grass-50 text-grass-800 hover:bg-grass-100`}>
                Sotildi
              </button>
            )}
            {l.status === 'pending' && (
              <button onClick={() => setConfirm('withdraw')} className={`${btn} bg-wood-50 text-wood-700 hover:bg-wood-100`}>
                Qaytarib olish
              </button>
            )}
            {l.status === 'rejected' && (
              <a href={BOT_URL} target="_blank" rel="noreferrer" className={`${btn} bg-wood-50 text-wood-700 hover:bg-wood-100`}>
                Botda tuzatish
              </a>
            )}
          </div>
        )}
        {error && <p className="text-sm font-semibold text-red-700">{error}</p>}
      </div>
    </li>
  );
}
