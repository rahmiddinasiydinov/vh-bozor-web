// Server-side reads from the backend. Cached briefly: listings change when moderators act,
// and a minute of delay on the public catalog is fine.
import { cacheLife } from 'next/cache';
import { API_URL } from './config';
import type { Listing, ListingPage, Meta, Stats } from './types';

async function get<T>(path: string): Promise<T | undefined> {
  const res = await fetch(`${API_URL}${path}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`GET ${path}: ${res.status}`);
  return (await res.json()) as T;
}

export async function getMeta() {
  'use cache';
  cacheLife('hours');
  return (await get<Meta>('/api/meta'))!;
}

export async function getStats() {
  'use cache';
  cacheLife('minutes');
  return (await get<Stats>('/api/stats'))!;
}

/** `query` is the catalog's URL query string (see backend parseCatalogQuery). */
export async function getListings(query: string) {
  'use cache';
  cacheLife('minutes');
  return (await get<ListingPage>(`/api/listings${query ? `?${query}` : ''}`))!;
}

export async function getListing(id: number) {
  'use cache';
  cacheLife('minutes');
  return get<Listing>(`/api/listings/${id}`);
}
