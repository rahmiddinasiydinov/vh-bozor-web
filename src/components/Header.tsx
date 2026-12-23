'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { NAV } from '@/lib/nav';
import { PlusIcon } from './icons';
import { Logo } from './Logo';
import { btnSun, wrap } from './ui';

/** Tablets and computers. Phones use the bottom tab bar instead. */
export function Header() {
  return (
    <header className="sticky top-0 z-40 hidden bg-cream/92 pt-[env(safe-area-inset-top)] backdrop-blur-md md:block">
      <div className={`${wrap} flex items-center gap-8 py-3.5`}>
        <Logo />
        <nav className="flex flex-1 items-center gap-7" aria-label="Asosiy">
          <Suspense fallback={<NavLinks />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>
        <Link href="/elon-berish" className={`${btnSun} min-h-12!`}>
          <PlusIcon strokeWidth={2.2} /> E&apos;lon berish
        </Link>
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
      {NAV.map((item) => {
        const on = Boolean(pathname?.startsWith(item.href)) || (item.href === '/elonlar' && Boolean(pathname?.startsWith('/elon/')));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={on ? 'page' : undefined}
            className={`flex min-h-11 items-center whitespace-nowrap text-ink hover:text-grass-700 ${on ? 'font-bold' : ''}`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
