import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CoverMedia } from '@/components/CoverMedia';
import { Gallery } from '@/components/Gallery';
import { PhoneIcon, ShieldIcon, TelegramIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { ListingCard } from '@/components/ListingCard';
import { ShareButton } from '@/components/ShareButton';
import { btnGhost, btnGreen, surface, wrap } from '@/components/ui';
import { getListing, getListings, getMeta } from '@/lib/api';
import { absolute, landingPath } from '@/lib/seo';
import { mediaUrl } from '@/lib/config';
import { amount, formatDate, formatPhone, formatPrice, priceNote } from '@/lib/format';

type Props = PageProps<'/elon/[id]'>;

async function load(params: Props['params']) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) return undefined;
  return getListing(Number(id));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [l, meta] = await Promise.all([load(params), getMeta()]);
  if (!l) return { title: "E'lon topilmadi" };
  const category = meta.all.find((c) => c.slug === l.category)?.name ?? l.category;
  const title = `${category} sotiladi, ${l.district} — ${formatPrice(l.price, l.currency)}`;
  const description =
    l.description || `${category} sotiladi: ${l.regionName} viloyati, ${l.district}. ${[l.breed, l.age, l.weight, amount(l.quantity, l.unit)].filter(Boolean).join(', ')}`;
  const photo = l.media.find((m) => m.type === 'photo');
  const images = photo ? [mediaUrl(photo.id)] : ['/logo.jpg'];
  return {
    title,
    description,
    alternates: { canonical: `/elon/${l.id}` },
    openGraph: { type: 'article', title, description, url: `/elon/${l.id}`, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default function ListingPage({ params }: Props) {
  return (
    <div className={`${wrap} relative md:pt-4`} data-app>
      {/* phones: a round button over the photo; from tablets up: a text link above it */}
      <Link
        href="/elonlar"
        className="inline-flex min-h-11 items-center gap-1.5 text-ink max-md:absolute max-md:top-3.5 max-md:left-3 max-md:z-10 max-md:size-12 max-md:justify-center max-md:rounded-full max-md:bg-white"
      >
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m15 5-7 7 7 7" />
        </svg>
        <span className="max-md:sr-only">E&apos;lonlar</span>
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <Detail params={params} />
      </Suspense>
    </div>
  );
}

async function Detail({ params }: { params: Props['params'] }) {
  const [l, meta] = await Promise.all([load(params), getMeta()]);
  if (!l) notFound();
  const category = meta.all.find((c) => c.slug === l.category);
  const sold = l.status === 'sold';
  const note = priceNote(l.quantity, l.pricePerItem, l.unit);
  const rows = [
    ['Manzil', `${l.regionName} viloyati, ${l.district}`],
    ['Zoti', l.breed],
    ['Yoshi', l.age],
    ['Vazni', l.weight],
    ["Bo'yi", l.height],
    [l.unit ? 'Miqdori' : 'Soni', amount(l.quantity, l.unit)],
    ["E'lon", `${l.id}-son, ${formatDate(l.publishedAt)}`],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  const name = category?.name ?? l.category;
  const photos = l.media.filter((m) => m.type === 'photo').map((m) => mediaUrl(m.id));
  return (
    <>
      <article className="flex flex-col gap-x-14 gap-y-5 md:mt-2 md:flex-row md:items-start md:gap-x-6 lg:gap-x-14">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Product',
              name: `${name}, ${l.district}`,
              description: l.description || `${name} sotiladi: ${l.regionName} viloyati, ${l.district.replace(/\.$/, '')}.`,
              category: name,
              ...(photos.length && { image: photos }),
              url: absolute(`/elon/${l.id}`),
              offers: {
                '@type': 'Offer',
                price: l.price,
                priceCurrency: l.currency,
                availability: sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
                url: absolute(`/elon/${l.id}`),
                areaServed: { '@type': 'AdministrativeArea', name: `${l.regionName} viloyati, ${l.district}` },
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: "E'lonlar", item: absolute('/elonlar') },
                { '@type': 'ListItem', position: 2, name, item: absolute(landingPath(l.category)) },
                { '@type': 'ListItem', position: 3, name: `${l.regionName} viloyati`, item: absolute(landingPath(l.category, l.region)) },
                { '@type': 'ListItem', position: 4, name: `#${l.id}`, item: absolute(`/elon/${l.id}`) },
              ],
            },
          ],
        }}
      />
        <div className="min-w-0 md:flex-[1.4_1_0%]">
          {l.media.length > 0 ? (
            <Gallery media={l.media} alt={`${name}, ${l.district}`} sold={sold} postUrl={l.postUrl} />
          ) : (
            <div className="aspect-[4/3] overflow-hidden max-md:-mx-4 md:rounded-[20px]">
              <CoverMedia media={null} alt={`${name}, ${l.district}`} />
            </div>
          )}
          {l.description && (
            <section className="max-md:hidden">
              <h2 className="mt-10 mb-2.5 text-xl font-bold">Tavsif</h2>
              <p className="max-w-[60ch] text-[19px] leading-[1.6] whitespace-pre-line">{l.description}</p>
            </section>
          )}
        </div>

        <aside className={`flex min-w-0 flex-col gap-4 md:sticky md:top-28 md:flex-[1_1_0%] md:p-5 lg:gap-5 lg:p-7 ${surface} max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:shadow-none`}>
          <div>
            <h1 className="text-[17px] text-muted md:text-[19px]">
              <Link href={landingPath(l.category)} className="text-muted hover:text-ink">
                {name}
              </Link>
              , {l.district}
              <span className="sr-only">, {l.regionName} viloyati</span>
            </h1>
            <p className={`mt-0.5 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] whitespace-nowrap md:mt-1 md:text-[27px] lg:text-[32px] ${sold ? 'text-muted line-through' : ''}`}>
              {formatPrice(l.price, l.currency)}
            </p>
            {note && <p className="mt-1 text-muted">{note}</p>}
            {sold && <p className="mt-2 font-semibold">Sotildi</p>}
          </div>

          {!sold && (
            <a href={`tel:${l.phone}`} className={`${btnGreen} min-h-[60px]! w-full px-2.5! text-lg max-md:hidden lg:min-h-16! lg:text-xl`}>
              <PhoneIcon /> {formatPhone(l.phone)}
            </a>
          )}
          <div className="flex gap-2.5 max-md:hidden">
            {l.postUrl && (
              <a href={l.postUrl} target="_blank" rel="noreferrer" className={`${btnGhost} flex-1 px-3!`}>
                <TelegramIcon width={18} height={18} /> Telegramda
              </a>
            )}
            <ShareButton title={`${name}, ${l.district}`} className={`${btnGhost} flex-1 px-3!`} />
          </div>

          {l.description && <p className="text-[17px] leading-[1.55] whitespace-pre-line md:hidden">{l.description}</p>}

          <dl className="border-b border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="flex items-start gap-2.5 text-muted">
            <ShieldIcon width={22} height={22} className="shrink-0" />
            <span>
              Oldindan pul o&apos;tkazmang. Molni ko&apos;rib, keyin to&apos;lang.{' '}
              <Link href="/xavfsiz-savdo" className="text-grass-700 underline hover:text-ink">
                Xavfsiz savdo
              </Link>
            </span>
          </p>
          {l.postUrl && (
            <a href={l.postUrl} target="_blank" rel="noreferrer" className={`${btnGhost} md:hidden`}>
              <TelegramIcon width={18} height={18} /> Telegramda ko&apos;rish
            </a>
          )}
        </aside>
      </article>

      <Suspense fallback={null}>
        <Similar id={l.id} category={l.category} />
      </Suspense>

      {/* phones: the call button stays under the thumb */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex gap-2.5 border-t border-line bg-cream px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:hidden">
        {sold ? (
          <Link href={landingPath(l.category)} className={`${btnGreen} min-h-[60px]! flex-1 text-lg`}>
            Boshqa {name.toLowerCase()} e&apos;lonlari
          </Link>
        ) : (
          <a href={`tel:${l.phone}`} className={`${btnGreen} min-h-[60px]! flex-1 px-3! text-lg`}>
            <PhoneIcon /> Qo&apos;ng&apos;iroq qilish
          </a>
        )}
        <ShareButton title={`${name}, ${l.district}`} iconOnly className="press grid size-[60px] shrink-0 place-items-center rounded-xl border-[1.5px] border-wood-800 text-ink" />
      </div>
    </>
  );
}

async function Similar({ id, category }: { id: number; category: string }) {
  const [{ items }, meta] = await Promise.all([getListings(new URLSearchParams({ category, limit: '5' }).toString()), getMeta()]);
  const others = items.filter((x) => x.id !== id).slice(0, 4);
  if (others.length === 0) return null;
  return (
    <section className="mt-12 md:mt-20">
      <h2 className="mb-5 text-[22px] font-bold tracking-[-0.01em] md:mb-6 md:text-[26px]">O&apos;xshash e&apos;lonlar</h2>
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
        {others.map((x) => (
          <ListingCard key={x.id} listing={x} category={meta.all.find((c) => c.slug === x.category)} />
        ))}
      </div>
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 md:mt-2 md:flex-row" aria-hidden>
      <div className="aspect-[4/3] animate-pulse bg-wood-100 max-md:-mx-4 md:flex-[1.4_1_0%] md:rounded-[20px]" />
      <div className="h-96 animate-pulse rounded-[20px] bg-wood-100 md:flex-[1_1_0%]" />
    </div>
  );
}
