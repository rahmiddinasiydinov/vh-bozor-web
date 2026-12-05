import type { Metadata } from 'next';
import { getMeta } from '@/lib/api';
import { ListingForm } from './ListingForm';

export const metadata: Metadata = {
  title: "E'lon berish",
  description: "Hayvoningizni sotish uchun bepul e'lon bering. Moderator tekshirgach, e'lon Telegram kanal va saytda chiqadi.",
};

export default async function PostPage() {
  const meta = await getMeta();
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8">
      <h1 className="font-display text-3xl font-semibold text-wood-800 sm:text-4xl">E&apos;lon berish</h1>
      <p className="mt-2 text-wood-600">
        Bepul. Moderator tekshirgach, e&apos;lon Telegram kanal va saytda chiqadi.
      </p>
      <ListingForm meta={meta} />
    </div>
  );
}
