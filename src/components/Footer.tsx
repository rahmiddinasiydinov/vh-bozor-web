import Link from 'next/link';
import { getMeta } from '@/lib/api';
import { CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';
import { INFO } from '@/lib/nav';
import { landingPath } from '@/lib/seo';
import { wrap } from './ui';

const link = 'flex min-h-11 items-center text-wood-100 underline hover:text-white';

/** Also the crawlable index of the animal and region landing pages. */
export async function Footer() {
  const meta = await getMeta();
  return (
    <footer className="mt-28 bg-deep text-wood-100">
      <div className={`${wrap} flex flex-wrap items-center gap-x-8 gap-y-3 pt-11 pb-6`}>
        <p className="flex-[1_1_260px] text-xl leading-snug font-semibold text-white">
          Vodiy Hayvon Bozor
          <br />
          <span className="text-base font-normal text-wood-200">Farg&apos;ona vodiysi chorva bozori</span>
        </p>
        {INFO.map((item) => (
          <Link key={item.href} href={item.href} className={link}>
            {item.label}
          </Link>
        ))}
        <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className={link}>
          Telegram
        </a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={link}>
          Instagram
        </a>
      </div>
      <nav aria-label="Hayvonlar va viloyatlar" className={`${wrap} flex flex-wrap gap-x-5 gap-y-1 border-t border-white/10 pt-4 pb-10 text-[15px]`}>
        {meta.all.map((c) => (
          <Link key={c.slug} href={landingPath(c.slug)} className="flex min-h-9 items-center text-wood-200 hover:text-white">
            {c.name}
          </Link>
        ))}
        {meta.regions.map((r) => (
          <Link key={r.slug} href={landingPath(undefined, r.slug)} className="flex min-h-9 items-center text-wood-200 hover:text-white">
            {r.name}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
