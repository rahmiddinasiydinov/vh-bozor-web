'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { DEV_LOGIN } from '@/lib/config';
import type { Me } from '@/lib/types';
import { TelegramIcon } from './icons';

type Start = { code: string; url: string; expiresIn: number };
type Poll = { status: 'pending' } | (Me & { token: string });

const POLL_MS = 2000;

/**
 * One button: "Telegram orqali kirish". It opens the bot with a one-time code; the user taps
 * "Ha, saytga kirish" there and this page logs in by itself (polling the backend).
 * Works on phones and computers, needs no domain setup in @BotFather.
 */
export function TelegramLogin({ onDone }: { onDone?: () => void }) {
  const { login } = useAuth();
  const [start, setStart] = useState<Start | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The code is fetched ahead, so the button is a plain link: phones open Telegram from a
  // link tap reliably, while a window opened after an await is often blocked.
  const fresh = useCallback(async () => {
    setError(null);
    try {
      setStart(await apiFetch<Start>('/api/auth/start', { method: 'POST' }));
    } catch (err) {
      setError(err instanceof RequestError ? err.message : "Server bilan bog'lanib bo'lmadi.");
    }
  }, []);

  useEffect(() => {
    // Fetching on mount is the point: the button needs its link before the tap.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fresh();
  }, [fresh]);

  // Polls while waiting; also right away when the user comes back to this tab.
  useEffect(() => {
    if (!waiting || !start) return;
    let stopped = false;
    const check = async () => {
      clearTimeout(timer.current);
      try {
        const res = await apiFetch<Poll>(`/api/auth/poll?code=${start.code}`);
        if (stopped) return;
        if ('token' in res) {
          login(res.token, res);
          onDone?.();
          return;
        }
      } catch (err) {
        if (stopped) return;
        setWaiting(false);
        if (err instanceof RequestError && err.status === 410) {
          setError('Vaqt tugadi. Qaytadan bosing.');
          void fresh();
        } else {
          setError(err instanceof RequestError ? err.message : "Server bilan bog'lanib bo'lmadi.");
        }
        return;
      }
      timer.current = setTimeout(check, POLL_MS);
    };
    const onVisible = () => document.visibilityState === 'visible' && void check();
    document.addEventListener('visibilitychange', onVisible);
    timer.current = setTimeout(check, POLL_MS);
    return () => {
      stopped = true;
      clearTimeout(timer.current);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [waiting, start, login, onDone, fresh]);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <a
        href={start?.url ?? undefined}
        target="_blank"
        rel="noreferrer"
        aria-disabled={!start}
        onClick={(e) => {
          if (!start) return e.preventDefault();
          setError(null);
          setWaiting(true);
        }}
        className="press flex w-full max-w-xs items-center justify-center gap-2.5 rounded-xl bg-[#229ED9] px-5 py-3.5 text-lg font-bold text-white shadow-md hover:bg-[#1c8dc4] aria-disabled:cursor-wait aria-disabled:opacity-60"
      >
        <TelegramIcon width={22} height={22} /> Telegram orqali kirish
      </a>

      {waiting ? (
        <div className="flex flex-col items-center gap-1 text-center text-sm text-wood-600" role="status">
          <p className="flex items-center gap-2 font-semibold">
            <span className="size-3 animate-ping rounded-full bg-[#229ED9]" aria-hidden />
            Telegramda «Ha, saytga kirish» tugmasini bosing
          </p>
          <p>
            Telegram ochilmadimi?{' '}
            <a href={start?.url} target="_blank" rel="noreferrer" className="font-bold text-[#229ED9] underline">
              Qayta ochish
            </a>
          </p>
        </div>
      ) : (
        <p className="text-center text-sm text-wood-500">Parol kerak emas: Telegram ochiladi, bitta tugmani bosasiz.</p>
      )}

      {error && <p className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">{error}</p>}
      {DEV_LOGIN && <DevLogin onDone={onDone} />}
    </div>
  );
}

function DevLogin({ onDone }: { onDone?: () => void }) {
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="mt-4 w-full rounded-xl border-2 border-dashed border-wood-200 p-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const userId = Number(new FormData(e.currentTarget).get('userId'));
        try {
          const res = await apiFetch<Me & { token: string }>('/api/auth/dev', {
            method: 'POST',
            body: JSON.stringify({ userId }),
          });
          login(res.token, res);
          onDone?.();
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }}
    >
      <p className="text-xs font-bold tracking-wide text-wood-400 uppercase">Faqat lokal: Telegram ID bilan kirish</p>
      <div className="mt-2 flex gap-2">
        <input name="userId" inputMode="numeric" required className="h-10 min-w-0 flex-1 rounded-lg border border-wood-200 px-3" />
        <button className="rounded-lg bg-wood-700 px-3 font-bold text-white">Kirish</button>
      </div>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </form>
  );
}
