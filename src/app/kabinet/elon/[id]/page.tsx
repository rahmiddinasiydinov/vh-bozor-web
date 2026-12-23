import type { Metadata } from 'next';
import Link from 'next/link';
import { wrap } from '@/components/ui';
import { getMeta } from '@/lib/api';
import { OwnListingView } from './OwnListingView';

export const metadata: Metadata = { title: "Mening e'lonim", robots: { index: false } };

export default async function OwnListingPage({ params }: PageProps<'/kabinet/elon/[id]'>) {
  const [{ id }, meta] = await Promise.all([params, getMeta()]);
  return (
    <div className={`${wrap} pt-2 md:pt-4`} data-app>
      <Link href="/kabinet" className="inline-flex min-h-11 items-center gap-1.5 text-ink">
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m15 5-7 7 7 7" />
        </svg>
        Mening e&apos;lonlarim
      </Link>
      <OwnListingView id={id} categories={meta.all} />
    </div>
  );
}
