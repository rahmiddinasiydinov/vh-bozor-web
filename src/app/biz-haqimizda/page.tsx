import type { Metadata } from 'next';
import Link from 'next/link';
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
      <PageHeader
        title="Vodiyning chorva bozori bir joyda"
      />

      <div className="mx-auto max-w-5xl px-4">
        <section className="mt-12 grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div className="space-y-4 text-lg leading-relaxed text-wood-700">
            <p>
              Vodiy Hayvon Bozor hayvon sotuvchi va xaridorlarni bir joyda uchrashtiradi: sotuvchi e&apos;lon beradi,
              xaridor kerakli hayvonni qidirib topadi va e&apos;londagi raqamga qo&apos;ng&apos;iroq qiladi.
            </p>
            <p>
              Biz bozor emas, e&apos;lonlar joyimiz. Har bir e&apos;lonni moderator ko&apos;rib chiqadi, u Telegram kanal va
              shu saytda chiqadi. Kanal va Instagramda chorvachilik bo&apos;yicha foydali maslahatlar ham beramiz.
            </p>
            <p>
              Hozircha loyiha sinov bosqichida va uchta viloyatda ishlaydi: Andijon, Farg&apos;ona va Namangan.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt="Vodiy Hayvon Bozor logotipi"
            width={512}
            height={512}
            className="mx-auto w-full max-w-[12rem] -rotate-2 rounded-[2rem] shadow-2xl max-md:order-first sm:max-w-xs"
          />
        </section>

        <section className="mt-16">
          <h2 className="max-sm:text-center font-display text-3xl font-semibold text-wood-800">Biz bilan bog&apos;laning</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Contact href={CHANNEL_URL} icon={<TelegramIcon width={24} height={24} />} title="Telegram kanal" text="@vodiy_hayvon_bozor" tone="bg-[#229ED9]" />
            <Contact href={BOT_URL} icon={<TelegramIcon width={24} height={24} />} title="E'lon berish boti" text="@vhb_elon_bot" tone="bg-grass-600" />
            <Contact href={INSTAGRAM_URL} icon={<InstagramIcon width={24} height={24} />} title="Instagram" text="@vodiy_hayvon_bozor" tone="bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]" />
          </div>
        </section>

        <section className="mt-16 rounded-3xl border border-wood-100 bg-white p-8 text-center shadow-card">
          <p className="font-display text-2xl font-semibold text-wood-800">Hayvoningiz sotuvdami?</p>
          <Link href="/elon-berish" className="press mt-5 inline-block rounded-xl bg-sun-400 px-6 py-3 font-bold text-wood-900 hover:bg-sun-300">
            E&apos;lon berish
          </Link>
        </section>
      </div>
    </>
  );
}

function Contact({ href, icon, title, text, tone }: { href: string; icon: React.ReactNode; title: string; text: string; tone: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="lift flex items-center gap-4 rounded-2xl border border-wood-100 bg-white p-5 shadow-card max-sm:flex-col max-sm:text-center"
    >
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${tone}`}>{icon}</span>
      <span>
        <span className="block font-bold text-wood-800">{title}</span>
        <span className="block text-sm text-wood-500">{text}</span>
      </span>
    </a>
  );
}
