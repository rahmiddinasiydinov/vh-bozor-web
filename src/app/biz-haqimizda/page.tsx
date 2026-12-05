import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { InstagramIcon, TelegramIcon } from '@/components/icons';
import { getMeta, getStats } from '@/lib/api';
import { BOT_URL, CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Biz haqimizda',
  description:
    "Vodiy Hayvon Bozor — Andijon, Farg'ona va Namangan chorvadorlari uchun bepul e'lonlar: Telegram kanal, Instagram va vhb.uz sayti.",
};

export default async function AboutPage() {
  const meta = await getMeta();
  return (
    <>
      <PageHeader
        kicker="Vodiy Hayvon Bozor"
        title="Vodiyning chorva bozori bir joyda"
        lead="Biz Farg'ona vodiysida hayvon sotuvchi va oluvchini bog'laymiz: e'lon bepul, har birini moderator tekshiradi."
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
            className="mx-auto w-full max-w-xs -rotate-2 rounded-[2rem] shadow-2xl"
          />
        </section>

        <section className="mt-16">
          <h2 className="font-display text-3xl font-semibold text-wood-800">Hozir saytda</h2>
          <Suspense fallback={<div className="mt-6 h-28 animate-pulse rounded-2xl bg-wood-100" />}>
            <Numbers regions={meta.regions.map((r) => ({ slug: r.slug, name: r.name }))} />
          </Suspense>
        </section>

        <section className="mt-16">
          <h2 className="font-display text-3xl font-semibold text-wood-800">Biz bilan bog&apos;laning</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Contact href={CHANNEL_URL} icon={<TelegramIcon width={24} height={24} />} title="Telegram kanal" text="@vodiy_hayvon_bozor" tone="bg-[#229ED9]" />
            <Contact href={BOT_URL} icon={<TelegramIcon width={24} height={24} />} title="E'lon berish boti" text="Botda e'lon bering" tone="bg-grass-600" />
            <Contact href={INSTAGRAM_URL} icon={<InstagramIcon width={24} height={24} />} title="Instagram" text="@vodiy_hayvon_bozor" tone="bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]" />
          </div>
        </section>

        <section className="mt-16 rounded-3xl border border-wood-100 bg-white p-8 text-center shadow-card">
          <p className="font-display text-2xl font-semibold text-wood-800">Hayvoningiz sotuvdami?</p>
          <p className="mt-2 text-wood-600">E&apos;lon bering — bepul, bir necha daqiqada.</p>
          <Link href="/elon-berish" className="press mt-5 inline-block rounded-xl bg-sun-400 px-6 py-3 font-bold text-wood-900 hover:bg-sun-300">
            E&apos;lon berish
          </Link>
        </section>
      </div>
    </>
  );
}

async function Numbers({ regions }: { regions: { slug: string; name: string }[] }) {
  const stats = await getStats();
  const cells = [
    { n: stats.forSale, label: "sotuvdagi e'lon" },
    { n: stats.sold, label: 'sotilgan deb belgilangan' },
    ...regions.map((r) => ({ n: stats.byRegion[r.slug] ?? 0, label: `${r.name} viloyatida` })),
  ];
  return (
    <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
      {cells.map((c) => (
        <div key={c.label} className="rounded-2xl border border-wood-100 bg-white p-5 shadow-card">
          <dt className="sr-only">{c.label}</dt>
          <dd className="font-display text-4xl font-bold text-grass-700">{c.n}</dd>
          <dd className="mt-1 text-sm font-semibold text-wood-600">{c.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Contact({ href, icon, title, text, tone }: { href: string; icon: React.ReactNode; title: string; text: string; tone: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="lift flex items-center gap-4 rounded-2xl border border-wood-100 bg-white p-5 shadow-card"
    >
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${tone}`}>{icon}</span>
      <span>
        <span className="block font-bold text-wood-800">{title}</span>
        <span className="block text-sm text-wood-500">{text}</span>
      </span>
    </a>
  );
}
