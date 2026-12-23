import type { Metadata } from 'next';
import Link from 'next/link';
import { getMeta } from '@/lib/api';
import { EditListing } from './EditListing';

export const metadata: Metadata = { title: "E'lonni tahrirlash", robots: { index: false } };

export default async function EditListingPage({ params }: PageProps<'/kabinet/elon/[id]/tahrir'>) {
  const [{ id }, meta] = await Promise.all([params, getMeta()]);
  return (
    <div className="mx-auto max-w-[688px] px-4 md:px-6 md:pt-6" data-app>
      <Link href={`/kabinet/elon/${id}`} className="inline-flex min-h-11 items-center gap-1.5 text-ink max-md:hidden">
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m15 5-7 7 7 7" />
        </svg>
        E&apos;longa qaytish
      </Link>
      <EditListing id={id} meta={meta} />
    </div>
  );
}
