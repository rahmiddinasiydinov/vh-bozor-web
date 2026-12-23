'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';

/**
 * Phone navigation: four tabs pinned to the bottom. Tablets and computers use the header.
 * A listing's page and the posting steps put their own main button there instead.
 */
export function TabBar() {
  const pathname = usePathname();
  const { me } = useAuth();
  if (pathname.startsWith('/elon/')) return null;

  const at = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <nav
      aria-label="Asosiy"
      className="tabbar fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 items-center border-t border-line bg-white px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] md:hidden"
    >
      <Tab href="/" label="Asosiy" active={at('/')} icon={<HomeIcon bold={at('/')} />} />
      <Tab href="/elonlar" label="E'lonlar" active={at('/elonlar')} icon={<GridIcon bold={at('/elonlar')} />} />
      <Tab href="/elon-berish" label="Joylash" active={false} icon={<PostIcon />} />
      <Tab
        href={me ? '/kabinet' : '/kirish'}
        label="Kabinet"
        active={at('/kabinet') || at('/kirish')}
        icon={<UserIcon bold={at('/kabinet') || at('/kirish')} />}
      />
    </nav>
  );
}

function Tab({ href, label, icon, active }: { href: string; label: string; icon: ReactNode; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`flex h-14 flex-col items-center justify-center gap-0.5 text-[13px] ${active ? 'font-bold text-grass-700' : 'text-ink'}`}
    >
      <span className="grid h-[30px] place-items-center">{icon}</span>
      {label}
    </Link>
  );
}

const svg = (bold?: boolean) =>
  ({ width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: bold ? 2.4 : 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }) as const;
const HomeIcon = ({ bold }: { bold?: boolean }) => (
  <svg {...svg(bold)}>
    <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />
  </svg>
);
const GridIcon = ({ bold }: { bold?: boolean }) => (
  <svg {...svg(bold)}>
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </svg>
);
const PostIcon = () => (
  <span className="grid h-[30px] w-11 place-items-center rounded-[10px] bg-sun-400 text-ink">
    <svg {...svg(true)} width={22} height={22}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  </span>
);
const UserIcon = ({ bold }: { bold?: boolean }) => (
  <svg {...svg(bold)}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5" />
  </svg>
);
