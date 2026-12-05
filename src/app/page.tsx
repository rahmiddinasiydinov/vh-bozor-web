import Link from 'next/link';
import { Suspense } from 'react';
import { StepBadge } from '@/components/PageHeader';
import { CardsSkeleton, ListingCard } from '@/components/ListingCard';
import { ArrowIcon, InstagramIcon, PinIcon, SearchIcon, ShieldIcon, TelegramIcon } from '@/components/icons';
import { getListings, getMeta, getStats } from '@/lib/api';
import { BOT_URL, CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';
import type { Region } from '@/lib/types';

const select =
  'h-12 w-full rounded-xl bg-wood-50 px-3 text-[15px] font-semibold text-wood-800 outline-none focus-visible:ring-3 focus-visible:ring-sun-400 sm:w-auto sm:flex-1';

export default async function Home() {
  const meta = await getMeta();

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="meadow relative overflow-hidden">
        <Grass />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-24 md:grid-cols-[1.15fr_1fr] md:pt-16 md:pb-32">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white ring-1 ring-white/25">
              <PinIcon width={15} height={15} /> Andijon · Farg&apos;ona · Namangan
            </p>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] font-bold text-white sm:text-5xl lg:text-6xl">
              Vodiyning <span className="text-sun-300">chorva bozori</span> bir joyda
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">
              Vodiy bo&apos;ylab buqa, sigir, qo&apos;y, echki va boshqa hayvonlar e&apos;lonlari. Kerakli hayvonni toping va
              e&apos;londagi raqamga qo&apos;ng&apos;iroq qiling.
            </p>

            <form action="/elonlar" className="mt-8 max-w-xl rounded-2xl bg-white p-2 shadow-sign">
              <label className="relative block">
                <span className="sr-only">Qidirish</span>
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-wood-400" width={18} height={18} />
                <input
                  name="q"
                  placeholder="Zoti yoki tuman: Simmental, Asaka…"
                  className="h-12 w-full rounded-xl px-3 pl-10 text-[16px] text-wood-900 outline-none placeholder:text-wood-300 focus-visible:ring-3 focus-visible:ring-sun-400"
                />
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="hero-category">Hayvon turi</label>
                <select id="hero-category" name="category" defaultValue="" className={select}>
                  <option value="">Barcha hayvonlar</option>
                  {meta.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
                <label className="sr-only" htmlFor="hero-region">Viloyat</label>
                <select id="hero-region" name="region" defaultValue="" className={select}>
                  <option value="">Butun vodiy</option>
                  {meta.regions.map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.name} viloyati
                    </option>
                  ))}
                </select>
                <button type="submit" className="press h-12 rounded-xl bg-grass-600 px-6 font-bold text-white hover:bg-grass-700">
                  Qidirish
                </button>
              </div>
            </form>
          </div>

          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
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

      {/* ---------- categories ---------- */}
      <section className="relative z-10 mx-auto -mt-12 max-w-6xl px-4">
        <div className="rounded-3xl border border-wood-100 bg-white p-4 shadow-card sm:p-6">
          <h2 className="font-display text-2xl font-semibold text-wood-800">Qaysi hayvon kerak?</h2>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {meta.categories.map((c) => (
              <Link
                key={c.slug}
                href={`/elonlar?category=${c.slug}`}
                className="press group flex flex-col items-center gap-1 rounded-2xl bg-wood-50 px-2 py-3 text-center hover:bg-grass-50"
              >
                <span className="text-3xl transition-transform duration-200 group-hover:scale-110" aria-hidden>
                  {c.emoji}
                </span>
                <span className="text-sm font-bold text-wood-800">{c.name}</span>
                <Suspense fallback={<span className="h-4" />}>
                  <CategoryCount slug={c.slug} />
                </Suspense>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- latest ---------- */}
      <section className="mx-auto mt-14 max-w-6xl px-4">
        <SectionTitle title="Yangi e'lonlar" lead="Moderator tasdiqlagan, sotuvdagi hayvonlar." href="/elonlar" more="Hammasi" />
        <Suspense fallback={<CardsSkeleton />}>
          <Latest />
        </Suspense>
      </section>

      {/* ---------- regions ---------- */}
      <section className="mx-auto mt-20 max-w-6xl px-4">
        <SectionTitle title="Viloyatlar bo'yicha" lead="Hozircha Farg'ona vodiysining uchta viloyatida." />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {meta.regions.map((r) => (
            <RegionCard key={r.slug} region={r} />
          ))}
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="mx-auto mt-20 max-w-6xl px-4">
        <SectionTitle title="Qanday ishlaydi" href="/qanday-ishlaydi" more="Batafsil" />
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { title: "E'lon bering", text: 'Saytda yoki Telegram botda: hayvon turi, manzil, rasm va narx.' },
            { title: 'Moderator tekshiradi', text: "Tasdiqlangan e'lon Telegram kanal va saytda chiqadi." },
            { title: "Xaridor qo'ng'iroq qiladi", text: "E'londa sizning raqamingiz turadi, xaridor sizga o'zi bog'lanadi." },
          ].map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-wood-100 bg-white p-6 shadow-card">
              <StepBadge n={i + 1} />
              <h3 className="mt-4 font-display text-xl font-semibold text-wood-800">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-wood-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- safety + faq teasers ---------- */}
      <section className="mx-auto mt-6 grid max-w-6xl gap-4 px-4 md:grid-cols-2">
        <Link href="/xavfsiz-savdo" className="lift group flex gap-4 rounded-3xl bg-sun-200/70 p-6 sm:p-8">
          <ShieldIcon width={36} height={36} className="shrink-0 text-wood-700" />
          <div>
            <p className="font-display text-xl font-semibold text-wood-800">Xavfsiz savdo</p>
            <p className="mt-1 leading-relaxed text-wood-700">
              Ko&apos;rmasdan pul o&apos;tkazmang. Aldanmaslik uchun 6 ta oddiy qoida.
            </p>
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
            <p className="mt-1 leading-relaxed text-wood-700">
              Pullikmi? Kuniga nechta e&apos;lon? Rad etilsa nima qilaman? Javoblar shu yerda.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 font-bold text-grass-800 group-hover:gap-2">
              Javoblar <ArrowIcon width={16} height={16} />
            </span>
          </div>
        </Link>
      </section>

      {/* ---------- telegram band ---------- */}
      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="wood relative overflow-hidden rounded-3xl px-6 py-10 shadow-sign sm:px-10">
          <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="font-display text-3xl font-semibold text-white">
                E&apos;lonlar <span className="text-sun-300">Telegram kanalda</span> ham
              </h2>
              <p className="mt-2 max-w-xl text-wood-100/85">
                Har bir tasdiqlangan e&apos;lon kanalga ham chiqadi. Kanal va Instagramda chorvachilik bo&apos;yicha
                foydali maslahatlar ham bor.
              </p>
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
                className="press flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-bold text-white ring-1 ring-white/25 hover:bg-white/15"
              >
                <TelegramIcon /> Botda e&apos;lon berish
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="press flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-bold text-white ring-1 ring-white/25 hover:bg-white/15"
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

function SectionTitle({ title, lead, href, more }: { title: string; lead?: string; href?: string; more?: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-3xl font-semibold text-wood-800">{title}</h2>
        {lead && <p className="mt-1 text-wood-600">{lead}</p>}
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

async function Latest() {
  const [{ items }, meta] = await Promise.all([getListings('limit=8'), getMeta()]);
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

async function CategoryCount({ slug }: { slug: string }) {
  const { byCategory } = await getStats();
  const n = byCategory[slug] ?? 0;
  return <span className="text-xs font-semibold text-wood-500">{n ? `${n} ta` : '—'}</span>;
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
