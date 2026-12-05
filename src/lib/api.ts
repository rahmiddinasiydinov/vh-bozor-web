// Server-side reads from the backend, fresh on every request. The API itself caches its public
// answers at Cloudflare's edge for 30-60 s, so this stays cheap. (Next's own data cache would
// need Cache Components or an incremental cache store; neither is set up on Workers here.)
import { API_URL } from './config';
import type { Listing, ListingPage, Meta, Stats } from './types';

async function get<T>(path: string): Promise<T | undefined> {
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`GET ${path}: ${res.status}`);
  return (await res.json()) as T;
}

export async function getMeta() {
  return (await get<Meta>('/api/meta'))!;
}

export async function getStats() {
  return (await get<Stats>('/api/stats'))!;
}

/** `query` is the catalog's URL query string (see backend parseCatalogQuery). */
export async function getListings(query: string) {
  return (await get<ListingPage>(`/api/listings${query ? `?${query}` : ''}`))!;
}

export async function getListing(id: number) {
  return get<Listing>(`/api/listings/${id}`);
}
