import type { Metadata } from 'next';
import { h1 } from '@/components/ui';
import { getMeta } from '@/lib/api';
import { ListingForm } from './ListingForm';

export const metadata: Metadata = {
  alternates: { canonical: '/elon-berish' },
  title: "E'lon berish",
  description: "Hayvoningizni sotish uchun bepul e'lon bering. Moderator tekshirgach, e'lon Telegram kanal va saytda chiqadi.",
};

export default async function PostPage() {
  const meta = await getMeta();
  return (
    <div className="mx-auto max-w-[688px] px-4 md:px-6 md:pt-10" data-app>
      {/* Phones go straight to the first question. */}
      <h1 className={`${h1} max-md:sr-only`}>E&apos;lon berish</h1>
      <p className="mt-2.5 text-lg text-muted max-md:hidden">Bepul. Moderator tekshirgach saytda va Telegram kanalda chiqadi.</p>
      <ListingForm meta={meta} />
    </div>
  );
}
