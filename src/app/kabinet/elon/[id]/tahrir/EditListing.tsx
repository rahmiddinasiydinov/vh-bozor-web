'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Form } from '@/app/elon-berish/ListingForm';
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
  if (l === undefined || !me) return <div className="mt-8 h-96 animate-pulse rounded-3xl bg-wood-100" aria-label="Yuklanmoqda" />;

  const reason =
    l === null
      ? "E'lon topilmadi."
      : l.status === 'approved' && l.editWaiting
        ? "Oldingi tahrir hali moderatorda. Javobdan keyin yana tahrirlash mumkin."
        : l.status !== 'approved' && l.status !== 'rejected'
          ? l.status === 'pending'
            ? "E'lon moderatorda. Tekshirilgach tahrirlash mumkin bo'ladi."
            : "Bu e'lonni endi tahrirlab bo'lmaydi."
          : l.deleteRequested
            ? "O'chirish so'ralgan e'lonni tahrirlab bo'lmaydi."
            : null;
  if (reason || !l) {
    return (
      <div className="mt-8 rounded-2xl border-2 border-dashed border-wood-200 p-10 text-center">
        <p className="font-display text-xl font-semibold text-wood-800">{reason}</p>
        <Link href={l ? `/kabinet/elon/${l.id}` : '/kabinet'} className="press mt-5 inline-block rounded-xl bg-grass-600 px-4 py-2.5 font-bold text-white">
          Orqaga
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="mt-4 font-display text-3xl font-semibold text-wood-800">E&apos;lon #{l.id} ni tahrirlash</h1>
      <p className="mt-2 text-wood-600">
        {l.status === 'approved'
          ? "O'zgarishlar moderatorga boradi. Tasdiqlangunicha saytda va kanalda eski matn turadi."
          : "Moderator izohi bo'yicha tuzating va qayta yuboring."}
      </p>
      {l.rejectReason && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-red-800">Rad etish sababi: {l.rejectReason}</p>}
      <Form meta={meta} userPhone={me.user.phone} editing={l} />
    </>
  );
}
