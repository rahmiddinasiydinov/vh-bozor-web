'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TelegramLogin } from '@/components/TelegramLogin';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import type { Me } from '@/lib/types';

/** Only same-site paths, so a crafted ?next= can't send the user elsewhere. */
const safeNext = (next: string | null) => (next && /^\/(?!\/)/.test(next) ? next : '/kabinet');

export function LoginPanel() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const code = params.get('code');
  const { me, login } = useAuth();
  const done = useCallback(() => router.replace(next), [router, next]);
  const [linkError, setLinkError] = useState<string | null>(null);
  const redeemed = useRef(false);

  // A link from the bot's /login: …/kirish?code=… logs in right away.
  useEffect(() => {
    if (!code || redeemed.current) return;
    redeemed.current = true;
    apiFetch<Me & { token: string }>(`/api/auth/poll?code=${encodeURIComponent(code)}`)
      .then((res) => {
        if (!('token' in res)) throw new RequestError(410, 'expired', '');
        login(res.token, res);
        done();
      })
      .catch(() => setLinkError("Havola eskirgan yoki ishlatilgan. Botga qayta /login yozing yoki pastdagi tugmani bosing."));
  }, [code, login, done]);

  useEffect(() => {
    if (me) router.replace(next);
  }, [me, next, router]);

  return (
    <div className="rounded-3xl border border-wood-100 bg-white p-8 text-center shadow-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.jpg" alt="" width={88} height={88} className="mx-auto size-22 rounded-2xl shadow-sm" />
      <h1 className="max-sm:text-center mt-5 font-display text-3xl font-semibold text-wood-800">Kirish</h1>
      {code && !linkError && (
        <p className="mt-6 font-semibold text-wood-600" role="status">Kirilmoqda…</p>
      )}
      {linkError && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{linkError}</p>}
      <div className="mt-6">
        <TelegramLogin onDone={done} />
      </div>
    </div>
  );
}
