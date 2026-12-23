import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { PlusIcon, SearchIcon } from '@/components/icons';
import { Empty } from '@/components/Empty';
import { GoodsIcon } from '@/components/GoodsIcon';
import { JsonLd } from '@/components/JsonLd';
import { Rows, RowsSkeleton } from '@/components/ListingCard';
import { Logo } from '@/components/Logo';
import { btnGhost, btnGreen, btnSun, chip, tab, tabs, wrap } from '@/components/ui';
import { getListings, getMeta, getStats } from '@/lib/api';
import { CHANNEL_URL, INSTAGRAM_URL } from '@/lib/config';
import { absolute, landingPath } from '@/lib/seo';

/** The home page filtered by a chip is the same list as that animal's own page: one address in the index. */
export async function generateMetadata({ searchParams }: PageProps<'/'>): Promise<Metadata> {
  const { category, section } = await searchParams;
  const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);
  if (one(category)) return { alternates: { canonical: landingPath(one(category)) }, robots: { index: false, follow: true } };
  if (one(section)) return { alternates: { canonical: `/elonlar?section=${one(section)}` }, robots: { index: false, follow: true } };
  return { alternates: { canonical: '/' } };
}

const LIMIT = 12;

export default async function Home({ searchParams }: PageProps<'/'>) {
  const [meta, params] = await Promise.all([getMeta(), searchParams]);
  // The tabs and chips filter the list below in place (?section=…, ?category=…).
  const picked = meta.all.find((c) => c.slug === params.category);
  const section =
    (picked ? meta.sections.find((s) => s.categories.includes(picked)) : meta.sections.find((s) => s.slug === params.section)) ?? meta.sections[0];
  const base = section === meta.sections[0] ? '/' : `/?section=${section.slug}`;

  return (
    <div>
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

      <div className={wrap}>
        {/* Phones: the logo and the search line share the top row. From tablets up: headline, then search. */}
        <section className="flex items-center gap-3 pt-3.5 md:block md:max-w-[800px] md:pt-[72px] md:pb-11">
          <Logo className="h-[46px] md:hidden" />
          <h1 className="text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.12] font-bold tracking-[-0.02em] text-balance max-md:sr-only">
            Vodiyning chorva bozori
          </h1>
          <p className="mt-[18px] mb-8 text-xl text-muted max-md:hidden">
            Andijon, Farg&apos;ona va Namangan.{' '}
            <Suspense fallback={null}>
              <LiveCount />
            </Suspense>
          </p>
          <form
            action="/elonlar"
            role="search"
            className="flex h-[52px] min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border border-line bg-white pr-1.5 pl-3.5 shadow-card focus-within:border-grass-700 md:h-[72px] md:gap-3 md:rounded-[18px] md:pr-2 md:pl-[22px]"
          >
            <SearchIcon className="shrink-0 md:size-6" />
            <input
              type="search"
              name="q"
              aria-label="Qidirish"
              placeholder="Nima qidiryapsiz? Masalan: sigir, Asaka"
              enterKeyHint="search"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted md:text-lg"
            />
            <button type="submit" className={`${btnGreen} min-h-14! px-[26px]! max-md:hidden`}>
              Topish
            </button>
          </form>
        </section>

        {meta.sections.length > 1 && (
          <nav aria-label="Bo'lim" className={`${tabs} mt-2 md:mt-0 md:mb-5`}>
            {meta.sections.map((s, i) => (
              <Link key={s.slug} href={i === 0 ? '/' : `/?section=${s.slug}`} scroll={false} aria-current={s === section ? 'true' : undefined} className={tab(s === section)}>
                {s.name}
              </Link>
            ))}
          </nav>
        )}

        <nav aria-label={section.name} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pt-3.5 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:p-0">
          <Link href={base} scroll={false} aria-current={picked ? undefined : 'true'} className={chip(!picked)}>
            Hammasi
          </Link>
          {section.categories.map((c) => (
            <Link key={c.slug} href={`/?category=${c.slug}`} scroll={false} aria-current={picked?.slug === c.slug ? 'true' : undefined} className={chip(picked?.slug === c.slug)}>
              <GoodsIcon slug={c.slug} className="-ml-1.5 size-7" />
              {c.name}
            </Link>
          ))}
        </nav>

        <section className="pt-3.5 md:pt-9" aria-live="polite">
          <Suspense key={picked?.slug ?? section.slug} fallback={<RowsSkeleton />}>
            <Latest category={picked?.slug} section={section.slug} home={base} />
          </Suspense>
        </section>

        <section className="mt-10 flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-3xl bg-grass-800 p-7 text-white md:mt-[72px] md:p-12">
          <div className="flex-[1_1_420px]">
            <h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em] md:text-[34px]">Molingizni soting</h2>
            <p className="mt-2.5 text-lg text-grass-100 md:text-[19px]">E&apos;lon berish bepul. Rasm, narx va telefon raqami kifoya.</p>
          </div>
          <Link href="/elon-berish" className={`${btnSun} min-h-[60px]! text-lg`}>
            <PlusIcon strokeWidth={2.2} /> E&apos;lon berish
          </Link>
        </section>
      </div>
    </div>
  );
}

async function LiveCount() {
  const { forSale } = await getStats();
  return forSale ? <>Hozir {forSale} ta e&apos;lon sotuvda.</> : null;
}

async function Latest({ category, section, home }: { category?: string; section: string; home: string }) {
  const query = new URLSearchParams({ limit: String(LIMIT), section, ...(category && { category }) });
  const [{ items, total }, meta] = await Promise.all([getListings(query.toString()), getMeta()]);
  if (items.length === 0) {
    return (
      <Empty title="Hozircha bunday e'lon yo'q" text="Yangi e'lonlar har kuni qo'shiladi.">
        {category && (
          <Link href={home} scroll={false} className={btnGhost}>
            Hammasini ko&apos;rish
          </Link>
        )}
        <Link href="/elon-berish" className={btnSun}>
          E&apos;lon berish
        </Link>
      </Empty>
    );
  }
  return (
    <>
      <Rows items={items} categories={meta.all} />
      {total > items.length && (
        <p className="mt-6">
          <Link href={category ? landingPath(category) : home === '/' ? '/elonlar' : `/elonlar?section=${section}`} className={btnGhost}>
            Hamma {total} ta e&apos;lon
          </Link>
        </p>
      )}
    </>
  );
}
