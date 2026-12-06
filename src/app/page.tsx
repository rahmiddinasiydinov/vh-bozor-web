import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { StepBadge } from '@/components/PageHeader';
import { CardsSkeleton, ListingCard } from '@/components/ListingCard';
import { ArrowIcon, InstagramIcon, PinIcon, ShieldIcon, TelegramIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { getListings, getMeta, getStats } from '@/lib/api';
import { absolute, landingPath } from '@/lib/seo';
import { BOT_URL, CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';
import type { Region } from '@/lib/types';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home({ searchParams }: PageProps<'/'>) {
  const [meta, params] = await Promise.all([getMeta(), searchParams]);
  // Animal tiles filter the listings below in place (?category=…); tapping the chosen one clears it.
  const picked = meta.categories.find((c) => c.slug === params.category);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              name: 'Vodiy Hayvon Bozor',
              alternateName: 'VHB',
              url: absolute('/'),
              inLanguage: 'uz',
              potentialAction: {
                '@type': 'SearchAction',
                target: { '@type': 'EntryPoint', urlTemplate: `${absolute('/elonlar')}?q={search_term_string}` },
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@type': 'Organization',
              name: 'Vodiy Hayvon Bozor',
              url: absolute('/'),
              logo: absolute('/logo.jpg'),
              sameAs: [CHANNEL_URL, INSTAGRAM_URL],
            },
          ],
        }}
      />
      {/* ---------- hero ---------- */}
      <section className="meadow relative overflow-hidden max-sm:sr-only">
        <Grass />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-5 pb-16 sm:pt-12 sm:pb-24 md:grid-cols-[1.15fr_1fr] md:pt-16 md:pb-32">
          <div>
            <p className="hidden items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white ring-1 ring-white/25 sm:inline-flex">
              <PinIcon width={15} height={15} /> Andijon · Farg&apos;ona · Namangan
            </p>
            <h1 className="sr-only font-display leading-[1.05] sm:not-sr-only sm:mt-5 sm:block sm:text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
              Vodiyning <span className="text-sun-300">chorva bozori</span> bir joyda
            </h1>
          </div>

          <div className="relative mx-auto hidden w-full max-w-sm md:block md:max-w-none">
            <div className="absolute -inset-6 rounded-full bg-sun-300/25 blur-3xl" aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt="Vodiy Hayvon Bozor logotipi: yog'och lavha ustida qo'zichoq"
              width={512}
              height={512}
              className="relative aspect-square w-full rotate-2 rounded-[2rem] shadow-2xl ring-8 ring-white/20"
            />
            <Suspense fallback={null}>
              <LiveSticker />
            </Suspense>
          </div>
        </div>
      </section>

      {/* ---------- latest ---------- */}
      <section id="elonlar" className="mx-auto mt-8 max-w-6xl scroll-mt-20 px-4 sm:mt-14">
        <SectionTitle
          title={picked ? `${picked.emoji} ${picked.name}` : "Yangi e'lonlar"}
          href={picked ? landingPath(picked.slug) : '/elonlar'}
          more="Hammasi"
        />
        <Suspense key={picked?.slug ?? 'all'} fallback={<CardsSkeleton />}>
          <Latest category={picked?.slug} />
        </Suspense>
      </section>

      {/* ---------- regions ---------- */}
      <section className="mx-auto mt-20 hidden max-w-6xl px-4 md:block">
        <SectionTitle title="Viloyatlar bo'yicha" />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {meta.regions.map((r) => (
            <RegionCard key={r.slug} region={r} />
          ))}
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="mx-auto mt-20 hidden max-w-6xl px-4 md:block">
        <SectionTitle title="Qanday ishlaydi" href="/qanday-ishlaydi" more="Batafsil" />
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { title: "E'lon bering" },
            { title: 'Moderator tekshiradi' },
            { title: "Xaridor qo'ng'iroq qiladi" },
          ].map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-wood-100 bg-white p-6 shadow-card">
              <StepBadge n={i + 1} />
              <h3 className="mt-4 font-display text-xl font-semibold text-wood-800">{s.title}</h3>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- safety + faq teasers ---------- */}
      <section className="mx-auto mt-6 hidden max-w-6xl gap-4 px-4 md:grid md:grid-cols-2">
        <Link href="/xavfsiz-savdo" className="lift group flex gap-4 rounded-3xl bg-sun-200/70 p-6 sm:p-8">
          <ShieldIcon width={36} height={36} className="shrink-0 text-wood-700" />
          <div>
            <p className="font-display text-xl font-semibold text-wood-800">Xavfsiz savdo</p>
            <span className="mt-3 inline-flex items-center gap-1 font-bold text-wood-800 group-hover:gap-2">
              O&apos;qish <ArrowIcon width={16} height={16} />
            </span>
          </div>
        </Link>
        <Link href="/qanday-ishlaydi#savollar" className="lift group flex gap-4 rounded-3xl bg-grass-50 p-6 sm:p-8">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-grass-600 font-display text-xl font-bold text-white" aria-hidden>
            ?
          </span>
          <div>
            <p className="font-display text-xl font-semibold text-wood-800">Savollar bormi?</p>
            <span className="mt-3 inline-flex items-center gap-1 font-bold text-grass-800 group-hover:gap-2">
              Javoblar <ArrowIcon width={16} height={16} />
            </span>
          </div>
        </Link>
      </section>

      {/* ---------- telegram band ---------- */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:mt-16">
        <div className="wood relative overflow-hidden rounded-3xl px-5 py-7 shadow-sign sm:px-10 sm:py-10">
          <div className="relative grid items-center gap-6 max-sm:text-center md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="max-sm:text-center font-display text-2xl font-semibold text-white sm:text-3xl">
                E&apos;lonlar <span className="text-sun-300">Telegram kanalda</span> ham
              </h2>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
              <a
                href={CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
                className="press flex items-center justify-center gap-2 rounded-xl bg-sun-400 px-5 py-3 font-bold text-wood-900 hover:bg-sun-300"
              >
                <TelegramIcon /> Kanalga obuna
              </a>
              <a
                href={BOT_URL}
                target="_blank"
                rel="noreferrer"
                className="press hidden items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-bold text-white ring-1 ring-white/25 hover:bg-white/15 sm:flex"
              >
                <TelegramIcon /> Botda e&apos;lon berish
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="press hidden items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-bold text-white ring-1 ring-white/25 hover:bg-white/15 sm:flex"
              >
                <InstagramIcon /> Instagram
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 max-sm:flex-col max-sm:items-center max-sm:gap-1">
      <div>
        <h2 className="max-sm:text-center font-display text-3xl font-semibold text-wood-800">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1.5 font-bold text-grass-700 hover:text-grass-800">
          {more} <ArrowIcon width={18} height={18} />
        </Link>
      )}
    </div>
  );
}

function RegionCard({ region }: { region: Region }) {
  return (
    <Link
      href={`/elonlar?region=${region.slug}`}
      className="lift group relative overflow-hidden rounded-3xl bg-grass-700 p-6 text-white shadow-card"
    >
      <Mountains />
      <p className="relative font-display text-3xl font-bold">{region.name}</p>
      <p className="relative mt-1 text-white/80">{region.districts.length} ta tuman va shahar</p>
      <p className="relative mt-6 flex items-center justify-between">
        <Suspense fallback={<span className="h-6" />}>
          <RegionCount slug={region.slug} />
        </Suspense>
        <span className="grid size-10 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-sun-400 group-hover:text-wood-900">
          <ArrowIcon width={18} height={18} />
        </span>
      </p>
    </Link>
  );
}

async function RegionCount({ slug }: { slug: string }) {
  const { byRegion } = await getStats();
  const n = byRegion[slug] ?? 0;
  return <span className="rounded-full bg-sun-400 px-3 py-1 text-sm font-bold text-wood-900">{n ? `${n} ta e'lon` : "E'lon kutilmoqda"}</span>;
}

async function Latest({ category }: { category?: string }) {
  const query = new URLSearchParams({ limit: '8', ...(category && { category }) });
  const [{ items }, meta] = await Promise.all([getListings(query.toString()), getMeta()]);
  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border-2 border-dashed border-wood-200 p-10 text-center text-wood-600">
        Hozircha e&apos;lonlar yo&apos;q. Birinchi bo&apos;ling!
        <Link href="/elon-berish" className="mt-3 block font-bold text-grass-700">
          E&apos;lon berish →
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((l) => (
        <ListingCard key={l.id} listing={l} category={meta.categories.find((c) => c.slug === l.category)} />
      ))}
    </div>
  );
}

/** Live count pinned to the logo, like a price tag. Hidden while there are no listings. */
async function LiveSticker() {
  const { forSale } = await getStats();
  if (!forSale) return null;
  return (
    <Link
      href="/elonlar"
      className="press absolute -bottom-5 -left-3 flex -rotate-3 items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sign sm:-left-6"
    >
      <span className="relative flex size-3">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-grass-500 opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-3 rounded-full bg-grass-600" />
      </span>
      <span>
        <span className="block font-display text-2xl leading-none font-bold text-wood-800">{forSale} ta</span>
        <span className="text-sm font-semibold text-wood-500">e&apos;lon sotuvda</span>
      </span>
    </Link>
  );
}

/** The logo's mountain line, as a faint backdrop for region cards. */
function Mountains() {
  return (
    <svg className="absolute -right-4 -bottom-2 h-28 w-64 text-white/10" viewBox="0 0 256 112" fill="currentColor" aria-hidden>
      <path d="M0 112 70 30l28 30 46-56 112 108Z" />
    </svg>
  );
}

/** Blades of grass along the bottom of the hero, like the logo's. */
function Grass() {
  return (
    <svg className="absolute inset-x-0 bottom-0 h-16 w-full text-cream" viewBox="0 0 1200 64" preserveAspectRatio="none" aria-hidden>
      <path
        fill="currentColor"
        d="M0 64V40l20-14 6 16 14-24 8 22 16-30 6 30 18-18 4 20 20-26 8 26 14-16 6 18 18-28 6 28 16-20 6 22 22-30 4 30 18-18 8 18 14-26 6 26 20-22 4 22 18-30 8 30 16-16 4 18 20-28 6 28 18-22 8 22 14-26 6 26 22-18 4 18 16-30 8 30 18-20 6 20 18-26 4 26 20-18 8 18 14-28 6 28 20-22 4 22 16-26 8 26 18-18 6 18 20-30 4 30 18-22 8 22 14-24 6 24 22-20 4 20 16-28 8 28 18-18 6 18 18-26 4 26 20-22 8 22 14-30 6 30 20-18 4 18 18-24 8 24 16-20 6 20 20-28 4 28 18-22 8 22 14-26 6 26 22-18 4 18 16-30 8 30 18-20 6 20 18-24 4 24 20-22 8 22 14-28 6 28 20-18 4 18 6 46Z"
      />
    </svg>
  );
}
