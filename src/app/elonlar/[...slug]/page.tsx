import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FilterIcon, PinIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { ListingCard } from '@/components/ListingCard';
import { getListings, getMeta } from '@/lib/api';
import { mediaUrl } from '@/lib/config';
import type { Category, Meta, Region } from '@/lib/types';
import { absolute, landingDescription, landingPath, landingTitle, parseLanding } from '@/lib/seo';

type Props = PageProps<'/elonlar/[...slug]'>;

async function resolve(props: Props) {
  const [{ slug }, raw, meta] = await Promise.all([props.params, props.searchParams, getMeta()]);
  const found = parseLanding(slug, meta);
  if (!found) notFound();
  const pageRaw = Array.isArray(raw.page) ? raw.page[0] : raw.page;
  const page = Math.max(1, Number(pageRaw) || 1);
  return { ...found, meta, page };
}

const query = (category?: Category, region?: Region, page = 1) =>
  new URLSearchParams({
    ...(category && { category: category.slug }),
    ...(region && { region: region.slug }),
    ...(page > 1 && { page: String(page) }),
  });

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category, region, page } = await resolve(props);
  const result = await getListings(query(category, region, page).toString());
  const path = landingPath(category?.slug, region?.slug);
  const title = landingTitle(category, region) + (page > 1 ? ` — ${page}-sahifa` : '');
  const description = landingDescription(category, region);
  const cover = result.items.find((l) => l.cover?.type === 'photo')?.cover;
  return {
    title,
    description,
    alternates: { canonical: page > 1 ? `${path}?page=${page}` : path },
    // An empty landing page is thin content: kept out of the index until something is for sale.
    robots: result.total === 0 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: path, images: cover ? [mediaUrl(cover.id)] : ['/logo.jpg'] },
  };
}

export default async function LandingPage(props: Props) {
  const { category, region, meta, page } = await resolve(props);
  const result = await getListings(query(category, region, page).toString());
  const path = landingPath(category?.slug, region?.slug);
  const pageLink = (n: number) => (n > 1 ? `${path}?page=${n}` : path);
  const filters = `/elonlar?${query(category, region)}`;

  const crumbs = [
    { name: "E'lonlar", path: '/elonlar' },
    ...(category ? [{ name: category.name, path: landingPath(category.slug) }] : []),
    ...(region ? [{ name: `${region.name} viloyati`, path: landingPath(category?.slug, region.slug) }] : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absolute(c.path) })),
        }}
      />

      <nav aria-label="Yo'l" className="flex flex-wrap items-center gap-1.5 text-[15px] font-bold text-wood-500 max-sm:justify-center">
        {crumbs.map((c, i) => (
          <span key={c.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>›</span>}
            {i < crumbs.length - 1 ? (
              <Link href={c.path} className="hover:text-wood-800">
                {c.name}
              </Link>
            ) : (
              <span className="text-wood-700">{c.name}</span>
            )}
          </span>
        ))}
      </nav>

      <div className="mt-3 flex items-center justify-between gap-3 max-sm:flex-col">
        <h1 className="font-display text-3xl font-semibold text-wood-800 max-sm:text-center sm:text-4xl">
          {category && <span aria-hidden>{category.emoji} </span>}
          {landingTitle(category, region)}
        </h1>
        <Link
          href={filters}
          className="press flex h-11 shrink-0 items-center gap-2 rounded-xl border border-wood-200 bg-white px-4 font-bold text-wood-700 hover:bg-wood-50"
        >
          <FilterIcon width={18} height={18} /> Saralash
        </Link>
      </div>

      <Related category={category} region={region} meta={meta} />

      <p className="mt-6 text-[15px] text-wood-600 max-sm:text-center">
        <b className="text-wood-800">{result.total} ta e&apos;lon</b>
      </p>

      {result.items.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-wood-200 px-6 py-14 text-center">
          <p className="text-4xl" aria-hidden>
            {category?.emoji ?? '🔍'}
          </p>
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
    </div>
  );
}

/** Neighbouring landing pages: the other regions for this animal, the other animals in this region. */
function Related({ category, region, meta }: { category?: Category; region?: Region; meta: Meta }) {
  const chip = 'press flex shrink-0 items-center gap-1.5 rounded-full border border-wood-200 bg-white px-4 py-2 text-[15px] font-bold whitespace-nowrap text-wood-700 hover:bg-wood-50';
  const on = 'press flex shrink-0 items-center gap-1.5 rounded-full bg-grass-600 px-4 py-2 text-[15px] font-bold whitespace-nowrap text-white';
  return (
    <div className="mt-5 space-y-2">
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {meta.regions.map((r) => (
          <Link key={r.slug} href={landingPath(category?.slug, r.slug === region?.slug && category ? undefined : r.slug)} className={r.slug === region?.slug ? on : chip}>
            <PinIcon width={15} height={15} /> {r.name}
          </Link>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {meta.categories.map((c) => (
          <Link key={c.slug} href={landingPath(c.slug === category?.slug && region ? undefined : c.slug, region?.slug)} className={c.slug === category?.slug ? on : chip}>
            <span aria-hidden>{c.emoji}</span> {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
