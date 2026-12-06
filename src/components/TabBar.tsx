'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';
import { NAV } from '@/lib/nav';
import { Avatar } from './Avatar';
import { ArrowIcon, InstagramIcon, TelegramIcon } from './icons';

/**
 * Phone and tablet navigation: a floating rounded bar at the bottom, like Telegram's tab bar.
 * Desktop (lg and up) keeps the header links instead.
 */
export function TabBar() {
  const pathname = usePathname();
  const { me } = useAuth();
  // The "Yana" sheet belongs to the page it was opened on: following a link closes it.
  const [moreAt, setMoreAt] = useState<string | null>(null);
  const more = moreAt === pathname;
  const setMore = (open: boolean) => setMoreAt(open ? pathname : null);

  const at = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const infoActive = NAV.some((n) => n.href !== '/elonlar' && at(n.href));

  return (
    <div className="tabbar lg:hidden">
      {more && (
        <>
          <button type="button" aria-label="Yopish" className="fixed inset-0 z-40 bg-wood-900/20" onClick={() => setMore(false)} />
          <nav
            aria-label="Boshqa sahifalar"
            className="sheet-in fixed inset-x-3 z-50 mx-auto max-w-md overflow-hidden rounded-[1.75rem] bg-white/95 p-2 shadow-[0_12px_40px_-8px_rgb(52_32_15/0.35)] ring-1 ring-wood-900/5 backdrop-blur-xl"
            style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 5.25rem)' }}
          >
            {NAV.filter((n) => n.href !== '/elonlar').map((n) => (
              <SheetLink key={n.href} href={n.href} active={at(n.href)}>
                {n.label}
              </SheetLink>
            ))}
            <div className="my-1 h-px bg-wood-100" />
            <SheetLink href={CHANNEL_URL} external icon={<TelegramIcon width={20} height={20} className="text-[#2aabee]" />}>
              Telegram kanal
            </SheetLink>
            <SheetLink href={INSTAGRAM_URL} external icon={<InstagramIcon width={20} height={20} className="text-[#e1306c]" />}>
              Instagram
            </SheetLink>
          </nav>
        </>
      )}

      <nav
        aria-label="Asosiy"
        className="fixed inset-x-3 z-50 mx-auto grid h-[4.25rem] max-w-md grid-cols-5 rounded-full bg-white/85 p-1.5 shadow-[0_8px_30px_-6px_rgb(52_32_15/0.3)] ring-1 ring-wood-900/5 backdrop-blur-xl"
        style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        <Tab href="/" label="Asosiy" active={at('/') && !more} icon={<HomeIcon />} />
        <Tab href="/elonlar" label="E'lonlar" active={at('/elonlar') && !more} icon={<ListIcon />} />
        <Tab href="/elon-berish" label="Joylash" active={false} icon={<PostIcon />} />
        <Tab
          href={me ? '/kabinet' : '/kirish'}
          label={me ? 'Kabinet' : 'Kirish'}
          active={(at('/kabinet') || at('/kirish')) && !more}
          icon={me ? <Avatar user={me.user} className="size-6 rounded-full text-xs" /> : <UserIcon />}
        />
        <button
          type="button"
          onClick={() => setMore(!more)}
          aria-expanded={more}
          className={tabClass(more || infoActive)}
        >
          <MoreIcon />
          <span>Yana</span>
        </button>
      </nav>
    </div>
  );
}

const tabClass = (active: boolean) =>
  `flex flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-none font-bold transition-colors duration-150 active:scale-95 ${
    active ? 'bg-grass-100 text-grass-700' : 'text-wood-500'
  }`;

function Tab({ href, label, icon, active }: { href: string; label: string; icon: ReactNode; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function SheetLink({ href, external, active, icon, children }: { href: string; external?: boolean; active?: boolean; icon?: ReactNode; children: ReactNode }) {
  const cls = `flex items-center gap-3 rounded-2xl px-4 py-3.5 text-[17px] font-bold ${active ? 'bg-grass-100 text-grass-800' : 'text-wood-800 active:bg-wood-50'}`;
  const body = (
    <>
      {icon}
      <span className="flex-1">{children}</span>
      <ArrowIcon width={16} height={16} className="text-wood-300" />
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {body}
    </Link>
  );
}

const svg = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
const HomeIcon = () => (
  <svg {...svg}>
    <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />
  </svg>
);
const ListIcon = () => (
  <svg {...svg}>
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </svg>
);
const PostIcon = () => (
  <span className="grid size-7 place-items-center rounded-full bg-sun-400 text-wood-900 shadow-[0_2px_0_0_var(--color-sun-500)]">
    <svg {...svg} width={18} height={18} strokeWidth={2.8}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  </span>
);
const UserIcon = () => (
  <svg {...svg}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5" />
  </svg>
);
const MoreIcon = () => (
  <svg {...svg}>
    <circle cx="6" cy="12" r="1.3" fill="currentColor" />
    <circle cx="12" cy="12" r="1.3" fill="currentColor" />
    <circle cx="18" cy="12" r="1.3" fill="currentColor" />
  </svg>
);
