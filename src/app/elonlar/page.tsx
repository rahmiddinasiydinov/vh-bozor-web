import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Filters } from '@/components/Filters';
import { CardsSkeleton, ListingCard } from '@/components/ListingCard';
import { getListings, getMeta } from '@/lib/api';
import { landingPath } from '@/lib/seo';

const DESCRIPTION =
  "Farg'ona vodiysida sotuvdagi buqa, sigir, qo'y, echki va boshqa hayvonlar. Viloyat, tuman va narx bo'yicha saralang.";

/**
 * The filtered catalog is one page for search engines: only animal type and region make their
 * own pages (the /elonlar/… landings, the canonical for those choices); any other filter or a
 * search is kept out of the index so endless combinations don't compete with them.
 */
export async function generateMetadata({ searchParams }: PageProps<'/elonlar'>): Promise<Metadata> {
  const raw = await searchParams;
  const one = (k: string) => {
    const v = raw[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const faceted = ['q', 'district', 'min', 'max', 'currency', 'sort', 'sold', 'page'].some((k) => one(k));
  const canonical = landingPath(one('category'), one('region'));
  return {
    title: "E'lonlar",
    description: DESCRIPTION,
    alternates: { canonical },
    // Type/region alone: the landing is canonical, no noindex (the two signals would contradict).
    robots: faceted ? { index: false, follow: true } : undefined,
  };
}

const KEYS = ['category', 'region', 'district', 'q', 'currency', 'min', 'max', 'sort', 'sold', 'page'] as const;

const title = <h1 className="max-sm:text-center shrink-0 font-display text-3xl font-semibold text-wood-800 sm:text-4xl">E&apos;lonlar</h1>;

export default async function CatalogPage({ searchParams }: PageProps<'/elonlar'>) {
  const meta = await getMeta();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      {/* No Suspense: the page renders per request anyway, and a fallback would put a second h1 in the HTML. */}
      <Filters meta={meta} title={title} />
      <Suspense fallback={<CardsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<'/elonlar'>['searchParams'] }) {
  const raw = await searchParams;
  const query = new URLSearchParams();
  for (const k of KEYS) {
    const v = raw[k];
    const value = Array.isArray(v) ? v[0] : v;
    if (value) query.set(k, value);
  }
  const [result, meta] = await Promise.all([getListings(query.toString()), getMeta()]);
  const category = meta.categories.find((c) => c.slug === query.get('category'));
  const region = meta.regions.find((r) => r.slug === query.get('region'));

  const pageLink = (page: number) => {
    const q = new URLSearchParams(query);
    if (page > 1) q.set('page', String(page));
    else q.delete('page');
    const s = q.toString();
    return s ? `/elonlar?${s}` : '/elonlar';
  };

  return (
    <section className="mt-6" aria-live="polite">
      <p className="text-[15px] text-wood-600 max-sm:text-center">
        {[category?.name, region && `${region.name} viloyati`, query.get('district')].filter(Boolean).join(' · ') ||
          'Butun vodiy'}
        {' — '}
        <b className="text-wood-800">{result.total} ta e&apos;lon</b>
      </p>

      {result.items.length === 0 ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-wood-200 px-6 py-14 text-center">
          <p className="text-4xl" aria-hidden>
            {category?.emoji ?? '🔍'}
          </p>
          <p className="mt-3 font-display text-xl font-semibold text-wood-800">Bu so&apos;rov bo&apos;yicha e&apos;lon topilmadi</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link href="/elonlar" className="press rounded-xl border border-wood-200 bg-white px-4 py-2.5 font-bold text-wood-700">
              Hamma e&apos;lonlar
            </Link>
            <Link href="/elon-berish" className="press rounded-xl bg-sun-400 px-4 py-2.5 font-bold text-wood-900">
              E&apos;lon berish
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {result.items.map((l) => (
            <ListingCard key={l.id} listing={l} category={meta.categories.find((c) => c.slug === l.category)} />
          ))}
        </div>
      )}

      {result.pages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Sahifalar">
          {result.page > 1 && (
            <Link href={pageLink(result.page - 1)} className="press rounded-xl border border-wood-200 bg-white px-4 py-2.5 font-bold text-wood-700">
              ← Oldingi
            </Link>
          )}
          <span className="px-3 text-[15px] font-semibold text-wood-600">
            {result.page} / {result.pages}
          </span>
          {result.page < result.pages && (
            <Link href={pageLink(result.page + 1)} className="press rounded-xl bg-grass-600 px-4 py-2.5 font-bold text-white">
              Keyingi →
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
