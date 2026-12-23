import type { Metadata } from 'next';
import Link from 'next/link';
import { Empty } from '@/components/Empty';
import { Catalog } from '@/components/Filters';
import { Pager, Rows } from '@/components/ListingCard';
import { btnGhost, btnSun } from '@/components/ui';
import { getListings, getMeta, getStats } from '@/lib/api';
import { landingPath } from '@/lib/seo';

const DESCRIPTION =
  "Farg'ona vodiysida sotuvdagi buqa, sigir, qo'y, echki, boshqa hayvonlar va yem-xashak. Viloyat, tuman va narx bo'yicha saralang.";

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
  // Feed has its own list; everything else about type and region belongs to a landing page.
  const feed = !one('category') && !one('region') && one('section') && one('section') !== 'hayvon';
  const canonical = feed ? `/elonlar?section=${one('section')}` : landingPath(one('category'), one('region'));
  return {
    title: "Hayvon va yem-xashak e'lonlari — narxlari",
    description: DESCRIPTION,
    alternates: { canonical },
    // Type/region alone: the landing is canonical, no noindex (the two signals would contradict).
    robots: faceted ? { index: false, follow: true } : undefined,
  };
}

const KEYS = ['section', 'category', 'region', 'district', 'q', 'currency', 'min', 'max', 'sort', 'sold', 'page'] as const;

export default async function CatalogPage({ searchParams }: PageProps<'/elonlar'>) {
  const raw = await searchParams;
  const query = new URLSearchParams();
  for (const k of KEYS) {
    const v = raw[k];
    const value = Array.isArray(v) ? v[0] : v;
    if (value) query.set(k, value);
  }
  // The count sits in the page title row and on the filter sheet's button, so the list is read first.
  const meta = await getMeta();
  // Counts beside the regions are for the goods type on screen.
  const section = meta.sections.find((s) => (query.get('category') ? s.categories.some((c) => c.slug === query.get('category')) : s.slug === query.get('section')));
  const [result, stats] = await Promise.all([getListings(query.toString()), getStats(section?.slug)]);

  const pageLink = (page: number) => {
    const q = new URLSearchParams(query);
    if (page > 1) q.set('page', String(page));
    else q.delete('page');
    const s = q.toString();
    return s ? `/elonlar?${s}` : '/elonlar';
  };

  return (
    <Catalog meta={meta} stats={stats} total={result.total}>
      {result.items.length === 0 ? (
        <Empty title="Hozircha bunday e'lon yo'q" text="Saralashni o'zgartirib ko'ring yoki keyinroq qaytib keling.">
          <Link href="/elonlar" className={btnGhost}>
            Hammasini ko&apos;rish
          </Link>
          <Link href="/elon-berish" className={btnSun}>
            E&apos;lon berish
          </Link>
        </Empty>
      ) : (
        <Rows items={result.items} categories={meta.all} small />
      )}
      <Pager page={result.page} pages={result.pages} href={pageLink} />
    </Catalog>
  );
}
