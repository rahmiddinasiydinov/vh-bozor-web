'use client';
import { useEffect, useRef, useState } from 'react';
import { RequestError } from '@/lib/auth';
import { CHANNEL_URL } from '@/lib/config';
import { TelegramIcon } from './icons';
import { btnGhost, btnGreen } from './ui';

/**
 * Posting needs a channel subscription. The listing is already kept (a draft, or the form still
 * filled in), so this only asks to subscribe and check again. Coming back from Telegram checks
 * by itself, once per return.
 */
export function SubscribeGate({ onCheck }: { onCheck: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const left = useRef(false);

  const check = async () => {
    setBusy(true);
    setError(null);
    try {
      await onCheck();
    } catch (err) {
      setError(
        err instanceof RequestError && err.code === 'not_subscribed'
          ? "Hali obuna bo'lmagansiz"
          : err instanceof RequestError
            ? err.message
            : 'Xatolik yuz berdi.',
      );
    } finally {
      setBusy(false);
    }
  };
  const checkRef = useRef(check);
  useEffect(() => {
    checkRef.current = check;
  });

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'hidden') left.current = true;
      else if (left.current) {
        left.current = false;
        void checkRef.current();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  return (
    <div className="mt-8 rounded-[20px] bg-sun-200 p-6 text-center md:p-8" role="alert">
      <h2 className="text-2xl font-bold">Kanalga obuna bo&apos;ling</h2>
      <p className="mt-2">E&apos;loningiz saqlandi. Obuna bo&apos;lgach tekshiruvga ketadi.</p>
      <div className="mx-auto mt-6 grid max-w-xs gap-2">
        <a
          href={CHANNEL_URL}
          target="_blank"
          rel="noreferrer"
          onClick={() => (left.current = true)}
          className={btnGreen}
        >
          <TelegramIcon width={20} height={20} /> Obuna bo&apos;lish
        </a>
        <button
          type="button"
          disabled={busy}
          onClick={() => void check()}
          className={btnGhost}
        >
          {busy ? '…' : 'Tekshirish'}
        </button>
      </div>
      {error && <p className="mt-4 font-semibold text-red-800">{error}</p>}
    </div>
  );
}
