'use client';
import { Avatar } from '@/components/Avatar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PlusIcon, TelegramIcon } from '@/components/icons';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { BOT_URL } from '@/lib/config';
import { formatDate, shortPrice } from '@/lib/format';
import type { Me, OwnStatus } from '@/lib/types';

const STATUS: Record<OwnStatus, { label: string; tone: string }> = {
  pending: { label: '⏳ Tekshirilmoqda', tone: 'bg-sun-200 text-wood-800' },
  approved: { label: '✅ Sotuvda', tone: 'bg-grass-50 text-grass-800' },
  rejected: { label: '❌ Rad etilgan', tone: 'bg-red-50 text-red-700' },
  sold: { label: '🔴 Sotildi', tone: 'bg-wood-100 text-wood-700' },
  withdrawn: { label: '↩️ Qaytarib olingan', tone: 'bg-wood-50 text-wood-500' },
};

export function Cabinet() {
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
        <ul className="mt-4 space-y-3">
          {listings.map((l) => (
            <OwnListing key={l.id} listing={l} onChange={refresh} />
          ))}
        </ul>
      )}
    </>
  );
}

function OwnListing({ listing: l, onChange }: { listing: Me['listings'][number]; onChange: () => Promise<void> }) {
  const [confirm, setConfirm] = useState<'sold' | 'withdraw' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const status = STATUS[l.status];

  const act = async (action: 'sold' | 'withdraw') => {
    setBusy(true);
    setError(null);
    try {
      await apiFetch(`/api/my/listings/${l.id}/${action}`, { method: 'POST' });
      await onChange();
    } catch (err) {
      setError(err instanceof RequestError ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  return (
    <li className="rounded-2xl border border-wood-100 bg-white p-4 shadow-card">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-display text-lg font-semibold text-wood-800">#{l.id}</span>
        <span className={`rounded-lg px-2 py-0.5 text-sm font-bold ${status.tone}`}>{status.label}</span>
        {l.editWaiting && <span className="text-sm font-semibold text-wood-500">· tahrir tekshirilmoqda</span>}
        <span className="ml-auto text-sm text-wood-500">{formatDate(l.createdAt)}</span>
      </div>
      <p className="mt-2 text-wood-700">
        <b className="text-grass-700">{shortPrice(l.price, l.currency)}</b> · {l.district}
      </p>
      {l.rejectReason && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">Sabab: {l.rejectReason}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(l.status === 'approved' || l.status === 'sold') && (
          <Link href={`/elon/${l.id}`} className="rounded-lg bg-wood-50 px-3 py-2 text-sm font-bold text-wood-700 hover:bg-wood-100">
            Saytda ko&apos;rish
          </Link>
        )}
        {l.postUrl && (
          <a href={l.postUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-wood-50 px-3 py-2 text-sm font-bold text-wood-700 hover:bg-wood-100">
            Kanalda
          </a>
        )}
        {l.status === 'approved' && confirm !== 'sold' && (
          <button onClick={() => setConfirm('sold')} className="rounded-lg bg-grass-50 px-3 py-2 text-sm font-bold text-grass-800 hover:bg-grass-100">
            Sotildi deb belgilash
          </button>
        )}
        {l.status === 'pending' && confirm !== 'withdraw' && (
          <button onClick={() => setConfirm('withdraw')} className="rounded-lg bg-wood-50 px-3 py-2 text-sm font-bold text-wood-700 hover:bg-wood-100">
            Qaytarib olish
          </button>
        )}
        {l.status === 'rejected' && (
          <a href={BOT_URL} target="_blank" rel="noreferrer" className="rounded-lg bg-wood-50 px-3 py-2 text-sm font-bold text-wood-700 hover:bg-wood-100">
            Botda tuzatish
          </a>
        )}
        {confirm && (
          <span className="flex flex-wrap items-center gap-2 rounded-lg bg-sun-200/70 px-3 py-1.5 text-sm font-semibold text-wood-800">
            {confirm === 'sold' ? "Sotildi deb belgilansinmi? Kanaldagi post ham o'zgaradi." : 'E\'lon qaytarib olinsinmi?'}
            <button disabled={busy} onClick={() => act(confirm)} className="rounded-md bg-wood-800 px-2.5 py-1 font-bold text-white disabled:opacity-50">
              {busy ? '…' : 'Ha'}
            </button>
            <button disabled={busy} onClick={() => setConfirm(null)} className="rounded-md px-2 py-1 font-bold text-wood-600">
              Yo&apos;q
            </button>
          </span>
        )}
      </div>
      {error && <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
    </li>
  );
}
