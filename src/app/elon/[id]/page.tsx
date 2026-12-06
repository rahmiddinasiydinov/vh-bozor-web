import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Gallery } from '@/components/Gallery';
import { ArrowIcon, BackIcon, PhoneIcon, PinIcon, ShieldIcon, TelegramIcon } from '@/components/icons';
import { getListing, getMeta } from '@/lib/api';
import { mediaUrl } from '@/lib/config';
import { formatDate, formatPhone, formatPrice, priceNote } from '@/lib/format';

type Props = PageProps<'/elon/[id]'>;

async function load(params: Props['params']) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) return undefined;
  return getListing(Number(id));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [l, meta] = await Promise.all([load(params), getMeta()]);
  if (!l) return { title: "E'lon topilmadi" };
  const category = meta.categories.find((c) => c.slug === l.category)?.name ?? l.category;
  const title = `${category}, ${l.district} — ${formatPrice(l.price, l.currency)}`;
  const description =
    l.description || `${category} sotiladi: ${l.regionName} viloyati, ${l.district}. ${[l.breed, l.age, l.weight].filter(Boolean).join(', ')}`;
  const photo = l.media.find((m) => m.type === 'photo');
  return {
    title,
    description,
    openGraph: { title, description, images: photo ? [mediaUrl(photo.id)] : ['/logo.jpg'] },
  };
}

export default function ListingPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Link href="/elonlar" className="inline-flex items-center gap-1.5 rounded-lg py-1 font-bold text-wood-600 hover:text-wood-800">
        <BackIcon width={18} height={18} /> E&apos;lonlar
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
  const category = meta.categories.find((c) => c.slug === l.category);
  const sold = l.status === 'sold';
  const note = priceNote(l.quantity, l.pricePerItem);
  const rows = [
    ['Zoti', l.breed],
    ['Yoshi', l.age],
    ['Vazni', l.weight],
    ["Bo'yi", l.height],
    ['Soni', l.quantity ? `${l.quantity} ta` : null],
  ].filter((r): r is [string, string] => Boolean(r[1]));

  return (
    <article className="mt-4 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div>
        {l.media.length > 0 ? (
          <Gallery media={l.media} alt={`${category?.name ?? l.category}, ${l.district}`} sold={sold} postUrl={l.postUrl} />
        ) : (
          <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-wood-50 text-8xl">{category?.emoji}</div>
        )}

      </div>

      <aside className="lg:sticky lg:top-24 lg:row-span-2 lg:self-start">
        <div className="rounded-3xl border border-wood-100 bg-white p-6 shadow-card max-sm:text-center">
          <p className="flex items-center gap-2 text-[15px] font-bold text-wood-600 max-sm:flex-wrap max-sm:justify-center">
            <span className="text-2xl" aria-hidden>
              {category?.emoji}
            </span>
            {category?.name ?? l.category}
            <span className={`rounded-lg px-2.5 py-1 text-sm sm:ml-auto ${sold ? 'bg-red-50 text-red-700' : 'bg-grass-50 text-grass-700'}`}>
              {sold ? '🔴 Sotildi' : '🟢 Sotuvda'}
            </span>
          </p>

          <h1 className={`mt-3 font-display text-4xl leading-tight font-bold ${sold ? 'text-wood-400' : 'text-grass-700'}`}>
            {formatPrice(l.price, l.currency)}
          </h1>
          {note && <p className="mt-1 font-semibold text-wood-500">{note}</p>}

          <p className="mt-4 flex items-start gap-2 text-[17px] font-semibold text-wood-800 max-sm:justify-center">
            <PinIcon className="mt-0.5 shrink-0 text-grass-600" />
            {l.regionName} viloyati, {l.district}
          </p>

          {rows.length > 0 && (
            <dl className="mt-5 divide-y divide-wood-100 rounded-2xl bg-wood-50 px-4">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-wood-500">{k}</dt>
                  <dd className="text-right font-bold text-wood-800">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {!sold && (
            <a
              href={`tel:${l.phone}`}
              className="press mt-6 flex items-center justify-center gap-2 rounded-2xl bg-grass-600 py-4 font-display text-xl font-semibold text-white shadow-[0_3px_0_0_var(--color-grass-800)] hover:bg-grass-700"
            >
              <PhoneIcon /> {formatPhone(l.phone)}
            </a>
          )}
          {l.postUrl && (
            <a
              href={l.postUrl}
              target="_blank"
              rel="noreferrer"
              className="press mt-2 flex items-center justify-center gap-2 rounded-2xl border border-wood-200 py-3 font-bold text-wood-700 hover:bg-wood-50"
            >
              <TelegramIcon width={18} height={18} className="text-[#229ED9]" /> Kanaldagi post
            </a>
          )}

          <p className="mt-5 text-sm text-wood-400">
            E&apos;lon #{l.id} · {formatDate(l.publishedAt, true)}
          </p>
        </div>

        <Link href="/xavfsiz-savdo" className="press mt-4 flex items-center gap-3 rounded-2xl bg-sun-200/60 px-4 py-3 font-bold text-wood-800">
          <ShieldIcon className="shrink-0 text-wood-600" />
          <span className="flex-1">Xavfsiz savdo</span>
          <ArrowIcon width={16} height={16} />
        </Link>
      </aside>

      {l.description && (
        <section className="lg:col-start-1">
          <h2 className="max-sm:text-center font-display text-xl font-semibold text-wood-800">Tavsif</h2>
          <p className="mt-2 text-lg leading-relaxed whitespace-pre-line text-wood-700">{l.description}</p>
        </section>
      )}
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div className="mt-4 grid gap-8 lg:grid-cols-[1.35fr_1fr]" aria-hidden>
      <div className="aspect-[4/3] animate-pulse rounded-3xl bg-wood-100" />
      <div className="h-96 animate-pulse rounded-3xl bg-white" />
    </div>
  );
}
