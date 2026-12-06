'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiFetch, useAuth } from '@/lib/auth';
import type { Me } from '@/lib/types';

/** The parts of https://core.telegram.org/bots/webapps used here. */
type WebApp = {
  initData: string;
  /** Unverified copy of initData; only used to compare ids, the backend verifies initData. */
  initDataUnsafe: { user?: { id: number } };
  version: string;
  ready(): void;
  expand(): void;
  isVersionAtLeast(v: string): boolean;
  setHeaderColor(c: string): void;
  setBackgroundColor(c: string): void;
  disableVerticalSwipes?(): void;
  openTelegramLink(url: string): void;
  openLink(url: string): void;
  BackButton: { show(): void; hide(): void; onClick(f: () => void): void; offClick(f: () => void): void };
};
declare global {
  interface Window {
    Telegram?: { WebApp?: WebApp };
  }
}

const SDK = 'https://telegram.org/js/telegram-web-app.js';
const CREAM = '#fffaf1';
/** Telegram passes the launch data in the first URL's hash; remembered for later navigations. */
const FLAG = 'vhb-miniapp';

/** Loads Telegram's script only when opened as a Mini App, so the plain website pays nothing. */
function loadSdk(): Promise<WebApp | undefined> {
  if (window.Telegram?.WebApp) return Promise.resolve(window.Telegram.WebApp);
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = SDK;
    s.onload = () => resolve(window.Telegram?.WebApp);
    s.onerror = () => resolve(undefined);
    document.head.append(s);
  });
}

/**
 * Makes the site behave like a Mini App inside Telegram: full height, the page's colours in
 * Telegram's header, no swipe-down-to-close while scrolling, Telegram's own back button,
 * t.me links opened in Telegram, and the user logged in from Telegram's launch data.
 */
export function TelegramMiniApp() {
  const [app, setApp] = useState<WebApp>();
  const router = useRouter();
  const pathname = usePathname();
  const { me, login } = useAuth();

  useEffect(() => {
    const launched = location.hash.includes('tgWebAppData') || sessionStorage.getItem(FLAG) === '1';
    if (!launched) return;
    sessionStorage.setItem(FLAG, '1');
    void loadSdk().then((tg) => {
      if (!tg?.initData) return;
      tg.ready();
      tg.expand();
      tg.setHeaderColor(CREAM);
      tg.setBackgroundColor(CREAM);
      // Otherwise a downward scroll at the top of a page closes the app (Bot API 7.7+).
      if (tg.isVersionAtLeast('7.7')) tg.disableVerticalSwipes?.();
      document.documentElement.dataset.miniapp = '';
      setApp(tg);
    });
  }, []);

  // Logged in as whoever opened the app. A saved session of another Telegram account (the
  // WebView keeps one storage for all accounts on the device) is replaced.
  useEffect(() => {
    if (!app || me === undefined) return;
    if (me && me.user.id === app.initDataUnsafe.user?.id) return;
    apiFetch<Me & { token: string }>('/api/auth/miniapp', { method: 'POST', body: JSON.stringify({ initData: app.initData }) })
      .then((res) => login(res.token, res))
      .catch((err) => console.warn('Mini App login failed:', err));
  }, [app, me, login]);

  // Telegram's back button instead of a browser one (a Mini App has none).
  useEffect(() => {
    if (!app) return;
    const back = () => router.back();
    if (pathname === '/') app.BackButton.hide();
    else app.BackButton.show();
    app.BackButton.onClick(back);
    return () => app.BackButton.offClick(back);
  }, [app, pathname, router]);

  // Inside the app's WebView, t.me links must go through Telegram, other sites to the browser.
  useEffect(() => {
    if (!app) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented) return;
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin || !url.protocol.startsWith('http')) return;
      e.preventDefault();
      if (url.hostname === 't.me') app.openTelegramLink(url.href);
      else app.openLink(url.href);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [app]);

  return null;
}
