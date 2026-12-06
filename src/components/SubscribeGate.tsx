'use client';
import { useEffect, useRef, useState } from 'react';
import { RequestError } from '@/lib/auth';
import { CHANNEL_URL } from '@/lib/config';
import { TelegramIcon } from './icons';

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
    <div className="mt-8 rounded-3xl border border-sun-400 bg-sun-200/50 p-8 text-center" role="alert">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#229ED9] text-white">
        <TelegramIcon width={34} height={34} />
      </span>
      <h2 className="mt-5 font-display text-2xl font-semibold text-wood-800">Kanalga obuna bo&apos;ling</h2>
      <div className="mx-auto mt-6 grid max-w-xs gap-2">
        <a
          href={CHANNEL_URL}
          target="_blank"
          rel="noreferrer"
          onClick={() => (left.current = true)}
          className="press flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-5 py-3.5 text-lg font-bold text-white"
        >
          <TelegramIcon width={20} height={20} /> Obuna bo&apos;lish
        </a>
        <button
          type="button"
          disabled={busy}
          onClick={() => void check()}
          className="press rounded-xl bg-grass-600 px-5 py-3.5 text-lg font-bold text-white disabled:opacity-60"
        >
          {busy ? '…' : '↻ Tekshirish'}
        </button>
      </div>
      {error && <p className="mt-4 font-semibold text-red-700">{error}</p>}
    </div>
  );
}
