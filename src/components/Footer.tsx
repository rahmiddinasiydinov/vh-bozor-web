import Link from 'next/link';
import { BOT_URL, CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';
import { NAV } from '@/lib/nav';
import { InstagramIcon, TelegramIcon } from './icons';

export function Footer() {
  return (
    <footer className="wood mt-20 pb-[env(safe-area-inset-bottom)] text-wood-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt="" width={48} height={48} className="size-12 rounded-xl" />
            <p className="font-display text-xl leading-tight font-semibold text-white">
              Vodiy Hayvon Bozor
            </p>
          </div>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-wood-100/80">
            Andijon, Farg&apos;ona va Namangan chorvadorlari uchun e&apos;lonlar. Har bir e&apos;lonni moderator
            tekshiradi, keyin kanal va saytda chiqadi.
          </p>
        </div>

        <div>
          <p className="font-display text-sm font-semibold tracking-wide text-sun-300 uppercase">Bo&apos;limlar</p>
          <ul className="mt-3 space-y-2 text-[15px]">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link className="hover:text-white" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li><Link className="hover:text-white" href="/elon-berish">E&apos;lon berish</Link></li>
            <li><Link className="hover:text-white" href="/kabinet">Mening e&apos;lonlarim</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold tracking-wide text-sun-300 uppercase">Biz bilan</p>
          <ul className="mt-3 space-y-2 text-[15px]">
            <li>
              <a className="inline-flex items-center gap-2 hover:text-white" href={CHANNEL_URL} target="_blank" rel="noreferrer">
                <TelegramIcon width={18} height={18} /> Telegram kanal
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 hover:text-white" href={BOT_URL} target="_blank" rel="noreferrer">
                <TelegramIcon width={18} height={18} /> E&apos;lon berish boti
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 hover:text-white" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                <InstagramIcon width={18} height={18} /> @vodiy_hayvon_bozor
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-wood-100/60">
          © Vodiy Hayvon Bozor · vhb.uz
        </p>
      </div>
    </footer>
  );
}
