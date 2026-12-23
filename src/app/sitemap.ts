import type { MetadataRoute } from 'next';
import { getListings, getMeta } from '@/lib/api';
import { mediaUrl } from '@/lib/config';
import type { Listing } from '@/lib/types';
import { absolute, landingPath } from '@/lib/seo';

// Built per request from the live catalog: new listings and landing pages appear at once.
export const dynamic = 'force-dynamic';

const STATIC: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { path: '/', priority: 1, changeFrequency: 'daily' },
  { path: '/elonlar', priority: 0.9, changeFrequency: 'hourly' },
  { path: '/elon-berish', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/qanday-ishlaydi', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/xavfsiz-savdo', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/biz-haqimizda', priority: 0.4, changeFrequency: 'monthly' },
  { path: '/hamkorlik', priority: 0.4, changeFrequency: 'monthly' },
];

/** Every public listing, sold ones too (their pages stay up), page by page. */
async function allListings(sections: string[]) {
  const all: Listing[] = [];
  // The API lists one goods type at a time.
  for (const section of sections) {
    for (let page = 1; page <= 200; page++) {
      const res = await getListings(`section=${section}&sold=1&limit=48&page=${page}`);
      all.push(...res.items);
      if (page >= res.pages) break;
    }
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const meta = await getMeta();
  const listings = await allListings(meta.sections.map((s) => s.slug));
  const newest = (ls: Listing[]) => {
    const t = Math.max(...ls.map((l) => Date.parse(l.soldAt ?? l.publishedAt ?? '') || 0));
    return t > 0 ? new Date(t) : undefined;
  };

  // Landing pages only where something is for sale, so none of them is empty.
  const forSale = listings.filter((l) => l.status === 'approved');
  const landings: MetadataRoute.Sitemap = [];
  const addLanding = (ls: Listing[], category?: string, region?: string) => {
    if (ls.length) landings.push({ url: absolute(landingPath(category, region)), lastModified: newest(ls), changeFrequency: 'daily', priority: 0.8 });
  };
  for (const c of meta.all) addLanding(forSale.filter((l) => l.category === c.slug), c.slug);
  for (const r of meta.regions) addLanding(forSale.filter((l) => l.region === r.slug), undefined, r.slug);
  for (const c of meta.all) {
    for (const r of meta.regions) addLanding(forSale.filter((l) => l.category === c.slug && l.region === r.slug), c.slug, r.slug);
  }

  return [
    ...STATIC.map((s) => ({ url: absolute(s.path), changeFrequency: s.changeFrequency, priority: s.priority, ...(s.path === '/' || s.path === '/elonlar' ? { lastModified: newest(forSale) } : {}) })),
    ...landings,
    ...listings.map((l) => ({
      url: absolute(`/elon/${l.id}`),
      lastModified: newest([l]),
      changeFrequency: l.status === 'sold' ? ('yearly' as const) : ('weekly' as const),
      priority: l.status === 'sold' ? 0.3 : 0.7,
      images: l.media.filter((m) => m.type === 'photo').slice(0, 5).map((m) => mediaUrl(m.id)),
    })),
  ];
}
