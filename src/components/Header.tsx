'use client';
import { Avatar } from './Avatar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { useAuth } from '@/lib/auth';
import { NAV } from '@/lib/nav';
import { PlusIcon } from './icons';

export function Header() {
  const { me } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-wood-100 bg-cream/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl lg:h-16 items-center gap-3 px-4 lg:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Vodiy Hayvon Bozor, bosh sahifa">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="" width={40} height={40} className="size-9 rounded-xl shadow-sm lg:size-10" />
          <span className="font-display text-lg leading-none font-semibold text-wood-800 lg:max-xl:hidden">
            Vodiy <span className="text-grass-600">Hayvon</span> Bozor
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-[15px] font-semibold lg:flex" aria-label="Asosiy">
          <Suspense fallback={<NavLinks />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {me === undefined ? (
            <span className="h-9 w-20 animate-pulse rounded-lg bg-wood-100" aria-hidden />
          ) : me ? (
            <Link
              href="/kabinet"
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[15px] font-semibold text-wood-700 hover:bg-wood-100"
            >
              <Avatar user={me.user} className="size-7 rounded-full text-sm" />
              <span className="hidden sm:inline">Kabinet</span>
            </Link>
          ) : (
            <Link href="/kirish" className="rounded-lg px-3 py-2 text-[15px] font-semibold text-wood-700 hover:bg-wood-100">
              Kirish
            </Link>
          )}
          <Link
            href="/elon-berish"
            className="press flex items-center gap-1.5 rounded-xl bg-sun-400 px-3.5 py-2.5 text-[15px] font-bold text-wood-900 shadow-[0_2px_0_0_var(--color-sun-500)] hover:bg-sun-300"
          >
            <PlusIcon width={18} height={18} strokeWidth={2.6} />
            <span>
              E&apos;lon <span className="hidden sm:inline">berish</span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

/** The current page comes from the URL, known only at request time: hence the Suspense above. */
function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname?: string }) {
  return (
    <>
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.href === pathname ? 'page' : undefined}
          className={`rounded-lg px-3 py-2 whitespace-nowrap transition-colors ${
            item.href === pathname ? 'bg-grass-100 text-grass-800' : 'text-wood-700 hover:bg-wood-100'
          }`}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}
