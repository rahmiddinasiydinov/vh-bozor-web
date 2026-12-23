/** Categories that have a picture in public/goods (drawn as one set; see the names there). */
const DRAWN = new Set([
  'buqa', 'sigir', 'buzoq', 'qoy', 'echki', 'ot', 'parranda', 'mushuk', 'it', 'boshqa',
  'beda', 'somon', 'pichan', 'makkapoya', 'silos', 'senaj', 'kepak', 'omuxta_yem', 'kunjara', 'shrot', 'sheluxa', 'makka', 'arpa', 'boshqa_yem',
]);

/** The small picture before a category's name; nothing for a category added later without one. */
export function GoodsIcon({ slug, className = 'size-7' }: { slug: string; className?: string }) {
  if (!DRAWN.has(slug)) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/goods/${slug}.webp`} alt="" width={160} height={160} loading="lazy" decoding="async" className={`shrink-0 ${className}`} />;
}
