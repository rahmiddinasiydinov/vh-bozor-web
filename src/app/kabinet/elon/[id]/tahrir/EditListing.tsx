'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Form } from '@/app/elon-berish/ListingForm';
import { btnGreen, h1 } from '@/components/ui';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import type { Meta, OwnListing } from '@/lib/types';

/** Loads the owner's listing and shows the posting form prefilled, if it can be edited now. */
export function EditListing({ id, meta }: { id: string; meta: Meta }) {
  const router = useRouter();
  const { me } = useAuth();
  const [l, setL] = useState<OwnListing | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (me === null) return router.replace(`/kirish?next=/kabinet/elon/${id}/tahrir`);
    if (!me) return;
    apiFetch<OwnListing>(`/api/my/listings/${id}`)
      .then(setL)
      .catch((err) => {
        if (err instanceof RequestError && err.status === 404) setL(null);
        else setError(err instanceof RequestError ? err.message : "Server bilan bog'lanib bo'lmadi.");
      });
  }, [me, id, router]);

  if (error) return <p className="mt-8 rounded-2xl bg-red-50 p-6 font-semibold text-red-800">{error}</p>;
  if (l === undefined || !me) return <div className="mt-8 h-96 animate-pulse rounded-[20px] bg-wood-100" aria-label="Yuklanmoqda" />;

  const reason =
    l === null
      ? "E'lon topilmadi"
      : l.status === 'approved' && l.editWaiting
        ? "Tahrir tekshirilmoqda"
        : l.status !== 'approved' && l.status !== 'rejected'
          ? l.status === 'pending'
            ? "Tekshirilmoqda"
            : "Tahrirlab bo'lmaydi"
          : l.deleteRequested
            ? "O'chirish so'ralgan"
            : null;
  if (reason || !l) {
    return (
      <div className="flex flex-col items-start gap-4 py-14">
        <p className="text-[22px] font-semibold">{reason}</p>
        <Link href={l ? `/kabinet/elon/${l.id}` : '/kabinet'} className={btnGreen}>
          Orqaga
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className={`${h1} max-md:sr-only`}>{l.id}-son e&apos;lonni tahrirlash</h1>
      {l.rejectReason && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-red-800">{l.rejectReason}</p>}
      <Form meta={meta} userPhone={me.user.phone} editing={l} />
    </>
  );
}
