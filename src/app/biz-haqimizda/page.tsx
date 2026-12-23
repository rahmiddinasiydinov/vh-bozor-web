import type { Metadata } from 'next';
import Link from 'next/link';
import { btnSun } from '@/components/ui';
import { PageHeader } from '@/components/PageHeader';
import { InstagramIcon, TelegramIcon } from '@/components/icons';
import { BOT_URL, CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';

export const metadata: Metadata = {
  alternates: { canonical: '/biz-haqimizda' },
  title: 'Biz haqimizda',
  description:
    "Vodiy Hayvon Bozor — Andijon, Farg'ona va Namangan chorvadorlari uchun bepul e'lonlar: Telegram kanal, Instagram va vhb.uz sayti.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Vodiyning chorva bozori bir joyda" />

      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <section className="mt-6 max-w-[64ch] space-y-4 text-lg leading-relaxed">
          <p>
            Vodiy Hayvon Bozor hayvon sotuvchi va xaridorlarni bir joyda uchrashtiradi: sotuvchi e&apos;lon beradi, xaridor kerakli hayvonni qidirib topadi va
            e&apos;londagi raqamga qo&apos;ng&apos;iroq qiladi.
          </p>
          <p>
            Biz bozor emas, e&apos;lonlar joyimiz. Har bir e&apos;lonni moderator ko&apos;rib chiqadi, u Telegram kanal va shu saytda chiqadi. Kanal va Instagramda
            chorvachilik bo&apos;yicha foydali maslahatlar ham beramiz.
          </p>
          <p>Hozircha loyiha sinov bosqichida va uchta viloyatda ishlaydi: Andijon, Farg&apos;ona va Namangan.</p>
        </section>

        <section className="mt-14">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Biz bilan bog&apos;laning</h2>
          <ul className="mt-2 border-b border-line">
            <Contact href={CHANNEL_URL} icon={<TelegramIcon width={22} height={22} />} title="Telegram kanal" text="@vodiy_hayvon_bozor" />
            <Contact href={BOT_URL} icon={<TelegramIcon width={22} height={22} />} title="E'lon berish boti" text="@vhb_elon_bot" />
            <Contact href={INSTAGRAM_URL} icon={<InstagramIcon width={22} height={22} />} title="Instagram" text="@vodiy_hayvon_bozor" />
          </ul>
        </section>

        <section className="mt-14 flex flex-wrap items-center justify-between gap-5 rounded-[20px] bg-grass-800 p-7 md:p-10">
          <p className="text-2xl font-bold text-white md:text-[28px]">Hayvoningiz sotuvdami?</p>
          <Link href="/elon-berish" className={btnSun}>
            E&apos;lon berish
          </Link>
        </section>
      </div>
    </>
  );
}

function Contact({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <li className="border-t border-line">
      <a href={href} target="_blank" rel="noreferrer" className="flex min-h-16 items-center gap-4 py-3 text-ink">
        <span className="text-grass-700">{icon}</span>
        <span className="flex-1 text-lg font-semibold">{title}</span>
        <span className="text-muted">{text}</span>
      </a>
    </li>
  );
}
