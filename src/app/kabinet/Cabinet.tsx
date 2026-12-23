'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CoverMedia } from '@/components/CoverMedia';
import { Empty } from '@/components/Empty';
import { TelegramIcon } from '@/components/icons';
import { Dot, PlayDot } from '@/components/ListingCard';
import { btnGhost, btnGreen, btnSun, h1, linkBtn, surface } from '@/components/ui';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { BOT_URL } from '@/lib/config';
import { amount, formatPhone, formatPrice } from '@/lib/format';
import type { Category, Me } from '@/lib/types';
import { HIDDEN, STATUS } from './status';

type Own = Me['listings'][number];
type TabKey = '' | 'approved' | 'pending' | 'draft' | 'hidden' | 'rejected' | 'sold';

const TABS: { key: TabKey; label: string }[] = [
  { key: '', label: 'Hammasi' },
  { key: 'approved', label: 'Sotuvda' },
  { key: 'pending', label: 'Tekshirilmoqda' },
  { key: 'draft', label: 'Qoralama' },
  { key: 'hidden', label: 'Yashirin' },
  { key: 'rejected', label: 'Rad etildi' },
  { key: 'sold', label: 'Sotildi' },
];

/** A listing hidden from the site sits under "Yashirin", whatever its status. */
const tabOf = (l: Own): string => (l.hidden && (l.status === 'approved' || l.status === 'sold') ? 'hidden' : l.status);

export function Cabinet({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { me, logout } = useAuth();
  const [tab, setTab] = useState<TabKey>('');

  useEffect(() => {
    if (me === null) router.replace('/kirish?next=/kabinet');
  }, [me, router]);

  if (!me) return <div className="h-64 animate-pulse rounded-[20px] bg-wood-100" aria-label="Yuklanmoqda" />;
  const { user, listings } = me;
  const shown = tab ? listings.filter((l) => tabOf(l) === tab) : listings;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 md:items-end">
        <div>
          <h1 className={`${h1} max-md:text-[26px]`}>Mening e&apos;lonlarim</h1>
          <p className="mt-1 text-muted md:mt-2 md:text-lg">
            {[user.firstName, user.phone && formatPhone(user.phone)].filter(Boolean).join(', ') || (user.username ? `@${user.username}` : `ID ${user.id}`)}
          </p>
        </div>
        <button type="button" onClick={logout} className={`${linkBtn} text-ink!`}>
          Chiqish
        </button>
      </div>

      {!user.registered && (
        <div className="mt-5 rounded-2xl bg-sun-200 p-5">
          <p className="font-bold">Botda ro&apos;yxatdan o&apos;ting</p>
          <p className="mt-1">E&apos;lon berish uchun botda telefon raqamingizni yuborasiz.</p>
          <a href={BOT_URL} target="_blank" rel="noreferrer" className={`${btnGreen} mt-3 min-h-12!`}>
            <TelegramIcon width={18} height={18} /> Botni ochish
          </a>
        </div>
      )}

      <div
        role="group"
        aria-label="Holat bo'yicha"
        className="no-scrollbar sticky top-0 z-30 -mx-4 mt-2 flex gap-[22px] overflow-x-auto border-b border-line bg-cream px-4 md:static md:mx-0 md:mt-5 md:gap-7 md:px-0"
      >
        {TABS.map((t) => {
          const on = t.key === tab;
          const n = t.key ? listings.filter((l) => tabOf(l) === t.key).length : listings.length;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={on}
              onClick={() => setTab(t.key)}
              className={`flex min-h-[50px] shrink-0 items-center gap-1.5 border-b-[3px] px-0.5 whitespace-nowrap md:min-h-[52px] md:gap-2 md:text-[17px] ${
                on ? 'border-grass-700 font-bold text-ink' : 'border-transparent text-muted'
              }`}
            >
              {t.label} <span className="font-normal text-muted">{n}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <Empty title={listings.length === 0 ? "Hali e'lon bermagansiz" : "Bu yerda e'lon yo'q"} text={listings.length === 0 ? 'Bepul. Rasm, narx va telefon raqami kifoya.' : undefined}>
          {listings.length === 0 ? (
            <Link href="/elon-berish" className={btnSun}>
              E&apos;lon berish
            </Link>
          ) : (
            <button type="button" onClick={() => setTab('')} className={btnGhost}>
              Hammasini ko&apos;rish
            </button>
          )}
        </Empty>
      ) : (
        <ul className="mt-3.5 space-y-3 md:mt-6 md:space-y-4" aria-live="polite">
          {shown.map((l) => (
            <OwnRow key={l.id} listing={l} category={categories.find((c) => c.slug === l.category)} />
          ))}
        </ul>
      )}
    </>
  );
}

type Action = 'sold' | 'withdraw' | 'hide' | 'show' | 'delete' | 'submit';
type Confirmable = 'sold' | 'withdraw' | 'delete';
const ASK: Record<Confirmable, string> = { sold: 'Sotildimi?', withdraw: 'Qaytarib olinsinmi?', delete: "O'chirilsinmi?" };

/** The same row as on the public pages, with the listing's state on top and its actions on the right. */
function OwnRow({ listing: l, category }: { listing: Own; category?: Category }) {
  const { refresh } = useAuth();
  const [confirm, setConfirm] = useState<Confirmable | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const act = async (a: Action) => {
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/api/my/listings/${l.id}/${a}`, { method: 'POST' });
      await refresh();
    } catch (err) {
      setError(
        err instanceof RequestError && err.code === 'not_subscribed'
          ? "Avval Telegram kanalga obuna bo'ling, keyin qayta yuboring."
          : err instanceof RequestError
            ? err.message
            : 'Xatolik yuz berdi.',
      );
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const onSite = l.status === 'approved' || l.status === 'sold';
  const hidden = l.hidden && onSite;
  const status = hidden ? HIDDEN : STATUS[l.status];
  const name = category?.name ?? l.category;
  const note =
    l.rejectReason && l.status === 'rejected'
      ? l.rejectReason
      : l.deleteRequested
        ? "O'chirish so'ralgan. Moderator javobini kuting."
        : hidden
          ? "Saytda ko'rinmaydi. Kanaldagi post turibdi."
          : l.editWaiting
            ? 'Tahrir tekshirilmoqda.'
            : l.repostRequested
              ? "Kanalga qayta joylash so'ralgan."
              : l.status === 'pending'
                ? 'Javob Telegramga keladi.'
                : l.status === 'draft'
                  ? 'Hali yuborilmagan.'
                  : null;
  const main = `${btnGreen} min-h-12!`;
  const edit = `/kabinet/elon/${l.id}/tahrir`;
  const canEdit = !l.deleteRequested && (l.status === 'rejected' || (l.status === 'approved' && !l.editWaiting));

  return (
    <li className={`${surface} grid grid-cols-[124px_minmax(0,1fr)] items-center gap-x-3 p-2.5 max-md:rounded-2xl md:grid-cols-[200px_minmax(0,1fr)] md:gap-x-6 md:gap-y-1.5 md:p-4 lg:flex lg:gap-7`}>
      <Link
        href={`/kabinet/elon/${l.id}`}
        aria-label={`${name}, ${l.district}: e'lonni ochish`}
        className={`relative block h-[100px] w-[124px] shrink-0 overflow-hidden rounded-[10px] md:row-span-2 md:h-[150px] md:w-[200px] md:rounded-xl lg:h-[180px] lg:w-[240px] ${hidden ? 'opacity-60' : ''}`}
      >
        <CoverMedia media={l.cover} alt="" dim={l.status === 'sold'} />
        {l.cover?.type === 'video' && <PlayDot />}
      </Link>

      <div className="min-w-0 md:self-end lg:flex-1 lg:self-center">
        <p className={`flex items-center gap-1.5 text-sm font-semibold md:gap-2 md:text-base ${status.text}`}>
          <Dot className={status.dot} /> {status.label}
        </p>
        <p className="mt-0.5 truncate text-[19px] leading-tight font-bold tracking-[-0.01em] md:mt-1.5 md:text-[26px] md:tracking-[-0.02em]">
          <Link href={`/kabinet/elon/${l.id}`} className="text-ink">
            {formatPrice(l.price, l.currency)}
          </Link>
        </p>
        <p className="truncate text-[15px] text-muted md:text-base">
          {[name, l.breed, l.unit || (l.quantity ?? 0) > 1 ? amount(l.quantity, l.unit) : null, l.district].filter(Boolean).join(', ')}
        </p>
        {note && <p className="mt-1.5 max-w-[48ch] max-md:hidden">{note}</p>}
      </div>
      {note && <p className="col-span-2 mx-1 mt-2.5 text-[15px] md:hidden">{note}</p>}

      <div className="col-span-2 mx-1 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-1.5 md:col-span-1 md:mx-0 md:mt-0 md:gap-x-5 md:self-start md:border-0 md:pt-0 lg:shrink-0 lg:self-center lg:pr-2">
        {confirm ? (
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1" role="alertdialog" aria-label={ASK[confirm]}>
            <span className="font-semibold">{ASK[confirm]}</span>
            <button type="button" disabled={busy} onClick={() => act(confirm)} className={`${main} my-1 px-5!`}>
              {busy ? '…' : 'Ha'}
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirm(null)} className={linkBtn}>
              Yo&apos;q
            </button>
          </span>
        ) : (
          <>
            {l.status === 'approved' && !hidden && (
              <button type="button" onClick={() => setConfirm('sold')} className={`${main} my-1`}>
                Sotildi
              </button>
            )}
            {hidden && (
              <button type="button" disabled={busy} onClick={() => act('show')} className={`${main} my-1`}>
                Ko&apos;rsatish
              </button>
            )}
            {l.status === 'draft' && (
              <button type="button" disabled={busy} onClick={() => act('submit')} className={`${main} my-1`}>
                Yuborish
              </button>
            )}
            {l.status === 'rejected' && canEdit && (
              <Link href={edit} className={`${main} my-1`}>
                Tuzatish
              </Link>
            )}
            {l.status === 'approved' && canEdit && (
              <Link href={edit} className={`${linkBtn} inline-flex items-center`}>
                Tahrirlash
              </Link>
            )}
            {onSite && !hidden && (
              <button type="button" disabled={busy} onClick={() => act('hide')} className={linkBtn}>
                Yashirish
              </button>
            )}
            {l.status === 'pending' && (
              <button type="button" onClick={() => setConfirm('withdraw')} className={linkBtn}>
                Qaytarib olish
              </button>
            )}
            {l.status === 'draft' && (
              <button type="button" onClick={() => setConfirm('withdraw')} className={`${linkBtn} text-[#a8261b]!`}>
                O&apos;chirish
              </button>
            )}
            {(l.status === 'rejected' || l.status === 'sold') && !l.deleteRequested && (
              <button type="button" onClick={() => setConfirm('delete')} className={`${linkBtn} text-[#a8261b]!`}>
                O&apos;chirish
              </button>
            )}
          </>
        )}
        {error && (
          <p className="basis-full font-semibold text-[#a8261b]" role="alert">
            {error}
          </p>
        )}
      </div>
    </li>
  );
}
