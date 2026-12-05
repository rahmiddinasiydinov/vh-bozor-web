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
      <h1 className="mt-5 font-display text-3xl font-semibold text-wood-800">Kirish</h1>
      <p className="mt-2 leading-relaxed text-wood-600">
        Saytga Telegram hisobingiz orqali kirasiz. Parol kerak emas.
      </p>
      {code && !linkError && (
        <p className="mt-6 font-semibold text-wood-600" role="status">Kirilmoqda…</p>
      )}
      {linkError && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{linkError}</p>}
      <div className="mt-6">
        <TelegramLogin onDone={done} />
      </div>
      <ol className="mt-8 space-y-2 rounded-2xl bg-wood-50 p-4 text-left text-[15px] leading-relaxed text-wood-700">
        <li><b>1.</b> Tugmani bosing: Telegram ochiladi.</li>
        <li><b>2.</b> Botda «Ha, saytga kirish»ni bosing.</li>
        <li><b>3.</b> Shu sahifaga qayting: o&apos;zi kiradi.</li>
      </ol>
      <p className="mt-3 text-sm text-wood-500">
        Yoki botga <b className="text-wood-700">/login</b> yozing: u saytga kirish havolasini yuboradi.
        <br />
        E&apos;lon berish uchun bot bir marta telefon raqamingizni so&apos;raydi.
      </p>
    </div>
  );
}
