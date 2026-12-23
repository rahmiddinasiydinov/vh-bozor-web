'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Gallery } from '@/components/Gallery';
import { SubscribeGate } from '@/components/SubscribeGate';
import { CoverMedia } from '@/components/CoverMedia';
import { TelegramIcon } from '@/components/icons';
import { Dot } from '@/components/ListingCard';
import { btnGhost, btnGreen, surface } from '@/components/ui';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { amount, formatDate, formatPrice, priceNote } from '@/lib/format';
import type { Category, OwnListing } from '@/lib/types';
import { HIDDEN, STATUS } from '../../status';

type Action = 'sold' | 'withdraw' | 'hide' | 'show' | 'delete' | 'repost';
type Confirmable = 'sold' | 'withdraw' | 'delete' | 'repost';

const ASK: Record<Confirmable, { text: string; yes: string }> = {
  sold: { text: 'Sotildimi?', yes: 'Ha, sotildi' },
  withdraw: { text: 'Qaytarib olinsinmi?', yes: 'Ha, qaytarib olaman' },
  delete: {
    text: "O'chirilsinmi?",
    yes: "Ha, o'chirishni so'rayman",
  },
  repost: { text: "Kanalga qayta joylansinmi? So'rov adminga boradi, saytda e'lon bitta bo'lib qoladi.", yes: 'Ha, qayta joylansin' },
};

const action = 'press flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-4 font-semibold disabled:opacity-50';
const plain = `${btnGhost} w-full`;
const info = 'rounded-xl bg-wood-50 px-4 py-3';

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
      <div className="mt-2 flex flex-col gap-6 md:flex-row" aria-label="Yuklanmoqda">
        <div className="aspect-[4/3] animate-pulse rounded-[20px] bg-wood-100 md:flex-[1.4_1_0%]" />
        <div className="h-96 animate-pulse rounded-[20px] bg-wood-100 md:flex-[1_1_0%]" />
      </div>
    );
  }
  if (l === null) {
    return (
      <div className="flex flex-col items-start gap-4 py-14">
        <p className="text-[22px] font-semibold">E&apos;lon topilmadi</p>
        <Link href="/kabinet" className={btnGreen}>
          Mening e&apos;lonlarim
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.slug === l.category);
  const onSite = l.status === 'approved' || l.status === 'sold';
  const status = l.hidden && onSite ? HIDDEN : STATUS[l.status];
  const note = priceNote(l.quantity, l.pricePerItem, l.unit);
  const rows = [
    ['Manzil', `${l.regionName} viloyati, ${l.district}`],
    ['Zoti', l.breed],
    ['Yoshi', l.age],
    ['Vazni', l.weight],
    ["Bo'yi", l.height],
    [l.unit ? 'Miqdori' : 'Soni', amount(l.quantity, l.unit)],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <article className="flex flex-col gap-x-14 gap-y-5 md:mt-2 md:flex-row md:items-start md:gap-x-6 lg:gap-x-14">
      <div className={`min-w-0 md:flex-[1.4_1_0%] ${l.hidden ? 'opacity-60' : ''}`}>
        {l.media.length > 0 ? (
          <Gallery media={l.media} alt={`${category?.name ?? l.category}, ${l.district}`} sold={l.status === 'sold'} postUrl={l.postUrl} />
        ) : (
          <div className="aspect-[4/3] overflow-hidden max-md:-mx-4 md:rounded-[20px]">
            <CoverMedia media={null} alt="" />
          </div>
        )}
        {l.description && (
          <section>
            <h2 className="mt-8 mb-2.5 text-xl font-bold md:mt-10">Tavsif</h2>
            <p className="max-w-[60ch] text-[17px] leading-[1.6] whitespace-pre-line md:text-[19px]">{l.description}</p>
          </section>
        )}
      </div>

      <aside className="min-w-0 md:sticky md:top-28 md:flex-[1_1_0%]">
        <div className={`${surface} p-5 lg:p-7`}>
          <p className={`flex items-center gap-2 font-semibold ${status.text}`}>
            <Dot className={status.dot} /> {status.label}
          </p>
          <p className="mt-3 text-[17px] text-muted md:text-[19px]">
            {category?.name ?? l.category}, {l.district}
          </p>
          <h1 className={`mt-0.5 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] md:text-[27px] lg:text-[32px] ${l.status === 'sold' ? 'text-muted line-through' : ''}`}>
            {formatPrice(l.price, l.currency)}
          </h1>
          {note && <p className="mt-1 text-muted">{note}</p>}

          <dl className="mt-5 border-b border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 space-y-2 text-[15px]">
            {l.rejectReason && <p className="rounded-xl bg-red-50 px-4 py-3 text-red-800">{l.rejectReason}</p>}
            {l.deleteRequested && <p className="rounded-xl bg-sun-200 px-4 py-3 font-semibold">O&apos;chirish so&apos;ralgan. Moderator javobini kuting.</p>}
            {l.hidden && <p className={info}>Saytda ko&apos;rinmaydi. Kanaldagi post turibdi.</p>}
            {l.repostRequested && <p className={info}>Kanalga qayta joylash so&apos;ralgan.</p>}
            {l.editWaiting && <p className={info}>Tahrir tekshirilmoqda.</p>}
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
            <div className="mt-6 rounded-2xl bg-sun-200 p-4 font-semibold" role="alertdialog" aria-label={ASK[confirm].text}>
              <p>{ASK[confirm].text}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  disabled={!!busy}
                  onClick={() => act(confirm)}
                  className={`${action} ${confirm === 'delete' ? 'bg-[#a8261b] text-white' : 'bg-ink text-white'}`}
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
                <button onClick={() => setConfirm('sold')} className={`${btnGreen} w-full`}>
                  Sotildi deb belgilash
                </button>
              )}
              {onSite && !l.hidden && (
                <Link href={`/elon/${l.id}`} className={plain}>
                  Saytda ko&apos;rish
                </Link>
              )}
              {l.postUrl && (
                <a href={l.postUrl} target="_blank" rel="noreferrer" className={plain}>
                  <TelegramIcon width={18} height={18} /> Kanaldagi post
                </a>
              )}
              {l.status === 'approved' && l.postUrl && !l.repostRequested && !l.deleteRequested && (
                <button onClick={() => setConfirm('repost')} className={plain}>
                  Kanalga qayta joylash
                </button>
              )}
              {onSite && (
                // Undone with one tap, so no "are you sure".
                <button disabled={!!busy} onClick={() => act(l.hidden ? 'show' : 'hide')} className={plain}>
                  {busy === 'hide' || busy === 'show' ? '…' : l.hidden ? "Saytda ko'rsatish" : 'Saytdan yashirish'}
                </button>
              )}
              {(l.status === 'rejected' || (l.status === 'approved' && !l.editWaiting)) && !l.deleteRequested && (
                <Link href={`/kabinet/elon/${l.id}/tahrir`} className={plain}>
                  {l.status === 'rejected' ? 'Tuzatib qayta yuborish' : 'Tahrirlash'}
                </Link>
              )}
              {(l.status === 'pending' || l.status === 'draft') && (
                <button onClick={() => setConfirm('withdraw')} className={plain}>
                  {l.status === 'draft' ? "O'chirish" : 'Qaytarib olish'}
                </button>
              )}
              {(onSite || l.status === 'rejected') && !l.deleteRequested && (
                <button onClick={() => setConfirm('delete')} className={`${action} text-[#a8261b] underline`}>
                  O&apos;chirish
                </button>
              )}
            </div>
          )}
          {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-2 font-semibold text-red-800">{error}</p>}

          {l.posts.length > 1 && (
            <section className="mt-6">
              <h2 className="text-lg font-bold">Kanaldagi postlar ({l.posts.length})</h2>
              <ul className="mt-2 divide-y divide-line border-y border-line">
                {l.posts.map((p, i) => (
                  <li key={p.url}>
                    <a href={p.url} target="_blank" rel="noreferrer" className="flex justify-between gap-4 py-3 font-semibold text-ink hover:text-grass-700">
                      <span>
                        {l.posts.length - i}-post{i === 0 && ' (eng yangi)'}
                      </span>
                      <span className="font-normal text-muted">{formatDate(p.postedAt, true)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="mt-5 text-[15px] text-muted">
            {l.id}-son e&apos;lon. Yuborilgan: {formatDate(l.createdAt, true)}
            {l.publishedAt && `. Chiqqan: ${formatDate(l.publishedAt, true)}`}
          </p>
        </div>
      </aside>

    </article>
  );
}
