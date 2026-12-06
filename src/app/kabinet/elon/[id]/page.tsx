import type { Metadata } from 'next';
import Link from 'next/link';
import { BackIcon } from '@/components/icons';
import { getMeta } from '@/lib/api';
import { OwnListingView } from './OwnListingView';

export const metadata: Metadata = { title: "Mening e'lonim", robots: { index: false } };

export default async function OwnListingPage({ params }: PageProps<'/kabinet/elon/[id]'>) {
  const [{ id }, meta] = await Promise.all([params, getMeta()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Link href="/kabinet" className="inline-flex items-center gap-1.5 rounded-lg py-1 font-bold text-wood-600 hover:text-wood-800">
        <BackIcon width={18} height={18} /> Mening e&apos;lonlarim
      </Link>
      <OwnListingView id={id} categories={meta.categories} />
    </div>
  );
}
