'use client';
import { Avatar } from './Avatar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { NAV } from '@/lib/nav';
import { CloseIcon, PlusIcon } from './icons';

export function Header() {
  const { me } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-wood-100 bg-cream/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 lg:gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Vodiy Hayvon Bozor, bosh sahifa">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="" width={40} height={40} className="size-10 rounded-xl shadow-sm" />
          <span className="hidden font-display text-lg leading-none font-semibold text-wood-800 sm:block">
            Vodiy <span className="text-grass-600">Hayvon</span> Bozor
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-[15px] font-semibold lg:flex" aria-label="Asosiy">
          <Suspense fallback={<NavLinks />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-2">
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
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="press grid size-10 place-items-center rounded-xl text-wood-700 hover:bg-wood-100 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Menyuni yopish' : 'Menyu'}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <Suspense fallback={null}>
          <MobileMenu onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </header>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  // Following a link closes the menu.
  const [openedAt] = useState(pathname);
  useEffect(() => {
    if (pathname !== openedAt) onClose();
  }, [pathname, openedAt, onClose]);

  return (
    <nav id="mobile-menu" aria-label="Asosiy" className="border-t border-wood-100 bg-cream px-4 pt-2 pb-4 lg:hidden">
      <ul className="mx-auto max-w-6xl">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onClose}
              className={`block rounded-xl px-3 py-3 text-lg font-bold ${
                pathname === item.href ? 'bg-grass-100 text-grass-800' : 'text-wood-800 hover:bg-wood-100'
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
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

const MenuIcon = () => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
