'use client';
import Link from 'next/link';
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
    <div className="flex flex-col items-center text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-sign.jpg" alt="Vodiy Hayvon Bozor" width={500} height={272} className="h-auto w-[280px]" />
      <h1 className="mt-8 text-[28px] leading-tight font-bold tracking-[-0.02em]">Telegram orqali kiring</h1>
      <p className="mt-2.5 max-w-[28ch] text-[17px] text-muted">Parol kerak emas. Botda tasdiqlaysiz va shu yerga qaytasiz.</p>
      {code && !linkError && (
        <p className="mt-6 font-semibold" role="status">
          Kirilmoqda…
        </p>
      )}
      {linkError && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{linkError}</p>}
      <div className="mt-7 w-full">
        <TelegramLogin onDone={done} />
      </div>
      <Link href="/" className="mt-2 flex min-h-12 items-center text-ink underline">
        Kirmasdan ko&apos;rish
      </Link>
    </div>
  );
}
