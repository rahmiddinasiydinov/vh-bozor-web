// Search-engine helpers: landing paths for animal type / region pages, absolute URLs.
import type { Category, Meta, Region } from './types';
import { SITE_URL } from './config';

export const absolute = (path: string) => `${SITE_URL}${path}`;

/**
 * Landing pages: /elonlar/buqa, /elonlar/andijon, /elonlar/buqa/andijon.
 * Category and region slugs never overlap, so one segment is either.
 */
export const landingPath = (category?: string, region?: string) => ['/elonlar', category, region].filter(Boolean).join('/');

export function parseLanding(slug: string[], meta: Meta): { category?: Category; region?: Region } | undefined {
  const cat = (s?: string) => meta.all.find((c) => c.slug === s);
  const reg = (s?: string) => meta.regions.find((r) => r.slug === s);
  if (slug.length === 1) {
    const category = cat(slug[0]);
    const region = reg(slug[0]);
    return category || region ? { category, region } : undefined;
  }
  if (slug.length === 2) {
    const category = cat(slug[0]);
    const region = reg(slug[1]);
    return category && region ? { category, region } : undefined;
  }
  return undefined;
}

/** The search result title, in the words people type: "Buqa sotiladi — Andijon viloyati, narxlari". */
export function landingMetaTitle(category?: Category, region?: Region) {
  if (category && region) return `${category.name} sotiladi — ${region.name} viloyati, narxlari`;
  if (category) return `${category.name} sotiladi — narxlari, Farg'ona vodiysi`;
  return `${region!.name} viloyati mol bozori — hayvon e'lonlari`;
}

/** "Buqa e'lonlari — Andijon viloyati", "Andijon viloyati e'lonlari", "Buqa e'lonlari". */
export function landingTitle(category?: Category, region?: Region) {
  if (category && region) return `${category.name} e'lonlari — ${region.name} viloyati`;
  if (category) return `${category.name} e'lonlari`;
  return `${region!.name} viloyati e'lonlari`;
}

export function landingDescription(category?: Category, region?: Region) {
  const where = region ? `${region.name} viloyatida` : "Andijon, Farg'ona va Namangan viloyatlarida";
  const what = category ? category.name.toLowerCase() : "buqa, sigir, qo'y, echki va boshqa hayvonlar";
  // Feed has no breed or age.
  const shows = category && category.details.length === 0 ? 'narx, miqdor va rasmlar' : 'narx, zot, yosh va rasmlar';
  return `${where} ${what} sotiladi: ${shows}. Sotuvchining raqamiga to'g'ridan-to'g'ri qo'ng'iroq qiling.`;
}
