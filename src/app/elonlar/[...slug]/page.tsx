import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Empty } from '@/components/Empty';
import { GoodsIcon } from '@/components/GoodsIcon';
import { FilterIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { Pager, Rows } from '@/components/ListingCard';
import { btnGhost, btnSun, chip, h1, wrap } from '@/components/ui';
import { getListings, getMeta } from '@/lib/api';
import { mediaUrl } from '@/lib/config';
import type { Category, Meta, Region } from '@/lib/types';
import { absolute, landingDescription, landingMetaTitle, landingPath, landingTitle, parseLanding } from '@/lib/seo';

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
  const title = landingMetaTitle(category, region) + (page > 1 ? ` — ${page}-sahifa` : '');
  const description = landingDescription(category, region);
  const cover = result.items.find((l) => l.cover?.type === 'photo')?.cover;
  return {
    title,
    description,
    alternates: { canonical: page > 1 ? `${path}?page=${page}` : path },
    // An animal's or a region's own page is always in the index: it is what people search for. Only an
    // empty animal-in-region page (dozens of combinations) is thin content and waits for a listing.
    robots: result.total === 0 && category && region ? { index: false, follow: true } : undefined,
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
    <div className={`${wrap} pt-5 md:pt-10`} data-app>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absolute(c.path) })),
        }}
      />
      {result.items.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: landingTitle(category, region),
            itemListElement: result.items.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(`/elon/${l.id}`) })),
          }}
        />
      )}

      <nav aria-label="Yo'l" className="flex flex-wrap items-center gap-x-2 text-muted">
        {crumbs.map((c, i) => (
          <span key={c.path} className="flex min-h-9 items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i < crumbs.length - 1 ? (
              <Link href={c.path} className="underline hover:text-ink">
                {c.name}
              </Link>
            ) : (
              <span className="text-ink">{c.name}</span>
            )}
          </span>
        ))}
      </nav>

      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className={h1}>{landingTitle(category, region)}</h1>
          <p className="mt-2 text-lg text-muted">{result.total} ta e&apos;lon</p>
          <p className="mt-2 max-w-[64ch] text-muted">{landingDescription(category, region)}</p>
        </div>
        <Link href={filters} className={`${btnGhost} min-h-12!`}>
          <FilterIcon /> Saralash
        </Link>
      </div>

      <Related category={category} region={region} meta={meta} />

      <section className="mt-5 md:mt-9">
        {result.items.length === 0 ? (
          <Empty title="Hozircha bunday e'lon yo'q" text="Yangi e'lonlar har kuni qo'shiladi.">
            <Link href="/elonlar" className={btnGhost}>
              Hammasini ko&apos;rish
            </Link>
            <Link href="/elon-berish" className={btnSun}>
              E&apos;lon berish
            </Link>
          </Empty>
        ) : (
          <Rows items={result.items} categories={meta.all} />
        )}
        <Pager page={result.page} pages={result.pages} href={pageLink} />
      </section>
    </div>
  );
}

/** Neighbouring landing pages: the other regions for this animal, the other animals in this region. */
function Related({ category, region, meta }: { category?: Category; region?: Region; meta: Meta }) {
  const row = 'no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0';
  return (
    <div className="mt-5 space-y-2">
      <div className={row}>
        {(meta.sections.find((s) => category && s.categories.includes(category)) ?? meta.sections[0]).categories.map((c) => (
          <Link key={c.slug} href={landingPath(c.slug === category?.slug && region ? undefined : c.slug, region?.slug)} className={chip(c.slug === category?.slug)}>
            <GoodsIcon slug={c.slug} className="-ml-1.5 size-7" />
            {c.name}
          </Link>
        ))}
      </div>
      <div className={row}>
        {meta.regions.map((r) => (
          <Link key={r.slug} href={landingPath(category?.slug, r.slug === region?.slug && category ? undefined : r.slug)} className={chip(r.slug === region?.slug)}>
            {r.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
