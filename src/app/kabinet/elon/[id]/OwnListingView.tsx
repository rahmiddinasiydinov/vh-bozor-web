'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Gallery } from '@/components/Gallery';
import { SubscribeGate } from '@/components/SubscribeGate';
import { PinIcon, TelegramIcon } from '@/components/icons';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { formatDate, formatPrice, priceNote } from '@/lib/format';
import type { Category, OwnListing } from '@/lib/types';
import { STATUS } from '../../status';

type Action = 'sold' | 'withdraw' | 'hide' | 'show' | 'delete';
type Confirmable = 'sold' | 'withdraw' | 'delete';

const ASK: Record<Confirmable, { text: string; yes: string }> = {
  sold: { text: 'Sotildimi?', yes: 'Ha, sotildi' },
  withdraw: { text: 'Qaytarib olinsinmi?', yes: 'Ha, qaytarib olaman' },
  delete: {
    text: "O'chirilsinmi?",
    yes: "Ha, o'chirishni so'rayman",
  },
};

const action = 'press flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-bold disabled:opacity-50';
const plain = `${action} border border-wood-200 bg-white text-wood-700 hover:bg-wood-50`;

/** The owner's page for one listing: everything about it, and every action they have. */
export function OwnListingView({ id, categories }: { id: string; categories: Category[] }) {
  const router = useRouter();
  const { me, refresh: refreshMe } = useAuth();
  const [l, setL] = useState<OwnListing | null | undefined>(undefined);
  const [confirm, setConfirm] = useState<Confirmable | null>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setL(await apiFetch<OwnListing>(`/api/my/listings/${id}`));
    } catch (err) {
      if (err instanceof RequestError && err.status === 404) setL(null);
      else setError(err instanceof RequestError ? err.message : "Server bilan bog'lanib bo'lmadi.");
    }
  }, [id]);

  useEffect(() => {
    if (me === null) router.replace(`/kirish?next=/kabinet/elon/${id}`);
    // Loading the listing once the login is known is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (me) void load();
  }, [me, id, router, load]);

  const act = async (a: Action) => {
    setBusy(a);
    setError(null);
    try {
      await apiFetch(`/api/my/listings/${id}/${a}`, { method: 'POST' });
      await refreshMe();
      // A withdrawn listing has no page any more.
      if (a === 'withdraw') return router.replace('/kabinet');
      await load();
    } catch (err) {
      setError(err instanceof RequestError ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  if (l === undefined) {
    return (
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.35fr_1fr]" aria-label="Yuklanmoqda">
        <div className="aspect-[4/3] animate-pulse rounded-3xl bg-wood-100" />
        <div className="h-96 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }
  if (l === null) {
    return (
      <div className="mt-8 rounded-2xl border-2 border-dashed border-wood-200 p-10 text-center">
        <p className="font-display text-xl font-semibold text-wood-800">E&apos;lon topilmadi</p>
        <Link href="/kabinet" className="press mt-5 inline-block rounded-xl bg-grass-600 px-4 py-2.5 font-bold text-white">
          Mening e&apos;lonlarim
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.slug === l.category);
  const status = STATUS[l.status];
  const onSite = l.status === 'approved' || l.status === 'sold';
  const note = priceNote(l.quantity, l.pricePerItem);
  const rows = [
    ['Zoti', l.breed],
    ['Yoshi', l.age],
    ['Vazni', l.weight],
    ["Bo'yi", l.height],
    ['Soni', l.quantity ? `${l.quantity} ta` : null],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <article className="mt-4 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div className={l.hidden ? 'opacity-60' : ''}>
        {l.media.length > 0 ? (
          <Gallery media={l.media} alt={`${category?.name ?? l.category}, ${l.district}`} sold={l.status === 'sold'} postUrl={l.postUrl} />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-wood-50 text-8xl">{category?.emoji}</div>
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:row-span-2 lg:self-start">
        <div className="rounded-3xl border border-wood-100 bg-white p-6 shadow-card max-sm:text-center">
          <p className="flex items-center gap-2 text-[15px] font-bold text-wood-600 max-sm:flex-wrap max-sm:justify-center">
            <span className="text-2xl" aria-hidden>
              {category?.emoji}
            </span>
            {category?.name ?? l.category}
            <span className={`rounded-lg px-2.5 py-1 text-sm sm:ml-auto ${status.tone}`}>{status.label}</span>
          </p>

          <h1 className={`mt-3 font-display text-4xl leading-tight font-bold ${l.status === 'sold' ? 'text-wood-400' : 'text-grass-700'}`}>
            {formatPrice(l.price, l.currency)}
          </h1>
          {note && <p className="mt-1 font-semibold text-wood-500">{note}</p>}

          <p className="mt-4 flex items-start gap-2 text-[17px] font-semibold text-wood-800 max-sm:justify-center">
            <PinIcon className="mt-0.5 shrink-0 text-grass-600" />
            {l.regionName} viloyati, {l.district}
          </p>

          {rows.length > 0 && (
            <dl className="mt-5 divide-y divide-wood-100 rounded-2xl bg-wood-50 px-4">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-wood-500">{k}</dt>
                  <dd className="text-right font-bold text-wood-800">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-5 space-y-2 text-[15px]">
            {l.rejectReason && <p className="rounded-xl bg-red-50 px-4 py-3 text-red-800">❌ {l.rejectReason}</p>}
            {l.deleteRequested && (
              <p className="rounded-xl bg-sun-200/70 px-4 py-3 font-semibold text-wood-800">
                🗑 O&apos;chirish so&apos;ralgan
              </p>
            )}
            {l.hidden && (
              <p className="rounded-xl bg-wood-50 px-4 py-3 text-wood-700">
                🙈 Yashirin
              </p>
            )}
            {l.editWaiting && <p className="rounded-xl bg-wood-50 px-4 py-3 text-wood-700">✏️ Tahrir tekshirilmoqda</p>}
          </div>

          {/* a website draft waits for the channel subscription */}
          {l.status === 'draft' && !confirm && (
            <SubscribeGate
              onCheck={async () => {
                await apiFetch(`/api/my/listings/${l.id}/submit`, { method: 'POST' });
                await refreshMe();
                await load();
              }}
            />
          )}

          {/* actions */}
          {confirm ? (
            <div className="mt-6 rounded-2xl bg-sun-200/70 p-4 font-semibold text-wood-800" role="alertdialog" aria-label={ASK[confirm].text}>
              <p>{ASK[confirm].text}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  disabled={!!busy}
                  onClick={() => act(confirm)}
                  className={`${action} ${confirm === 'delete' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-wood-800 text-white'}`}
                >
                  {busy ? '…' : ASK[confirm].yes}
                </button>
                <button disabled={!!busy} onClick={() => setConfirm(null)} className={plain}>
                  Yo&apos;q
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-2">
              {l.status === 'approved' && (
                <button onClick={() => setConfirm('sold')} className={`${action} bg-grass-600 text-white shadow-[0_3px_0_0_var(--color-grass-800)] hover:bg-grass-700`}>
                  ✅ Sotildi deb belgilash
                </button>
              )}
              {onSite && !l.hidden && (
                <Link href={`/elon/${l.id}`} className={plain}>
                  👀 Saytda ko&apos;rish
                </Link>
              )}
              {l.postUrl && (
                <a href={l.postUrl} target="_blank" rel="noreferrer" className={plain}>
                  <TelegramIcon width={18} height={18} className="text-[#229ED9]" /> Kanaldagi post
                </a>
              )}
              {onSite && (
                // Undone with one tap, so no "are you sure".
                <button disabled={!!busy} onClick={() => act(l.hidden ? 'show' : 'hide')} className={plain}>
                  {busy === 'hide' || busy === 'show' ? '…' : l.hidden ? "👁 Saytda ko'rsatish" : '🙈 Saytdan yashirish'}
                </button>
              )}
              {(l.status === 'rejected' || (l.status === 'approved' && !l.editWaiting)) && !l.deleteRequested && (
                <Link href={`/kabinet/elon/${l.id}/tahrir`} className={plain}>
                  ✏️ {l.status === 'rejected' ? 'Tuzatib qayta yuborish' : 'Tahrirlash'}
                </Link>
              )}
              {(l.status === 'pending' || l.status === 'draft') && (
                <button onClick={() => setConfirm('withdraw')} className={plain}>
                  {l.status === 'draft' ? "🗑 O'chirish" : '↩️ Qaytarib olish'}
                </button>
              )}
              {(onSite || l.status === 'rejected') && !l.deleteRequested && (
                <button onClick={() => setConfirm('delete')} className={`${action} bg-red-50 text-red-700 hover:bg-red-100`}>
                  🗑 O&apos;chirish
                </button>
              )}
            </div>
          )}
          {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">{error}</p>}

          <p className="mt-5 text-sm text-wood-400">
            E&apos;lon #{l.id} · yuborilgan {formatDate(l.createdAt, true)}
            {l.publishedAt && ` · chiqqan ${formatDate(l.publishedAt, true)}`}
          </p>
        </div>
      </aside>

      {l.description && (
        <section className="lg:col-start-1">
          <h2 className="max-sm:text-center font-display text-xl font-semibold text-wood-800">Tavsif</h2>
          <p className="mt-2 text-lg leading-relaxed whitespace-pre-line text-wood-700">{l.description}</p>
        </section>
      )}
    </article>
  );
}
