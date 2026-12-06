import type { Metadata } from 'next';
import Link from 'next/link';
import { BackIcon } from '@/components/icons';
import { getMeta } from '@/lib/api';
import { EditListing } from './EditListing';

export const metadata: Metadata = { title: "E'lonni tahrirlash", robots: { index: false } };

export default async function EditListingPage({ params }: PageProps<'/kabinet/elon/[id]/tahrir'>) {
  const [{ id }, meta] = await Promise.all([params, getMeta()]);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-10">
      <Link href={`/kabinet/elon/${id}`} className="inline-flex items-center gap-1.5 rounded-lg py-1 font-bold text-wood-600 hover:text-wood-800">
        <BackIcon width={18} height={18} /> E&apos;longa qaytish
      </Link>
      <EditListing id={id} meta={meta} />
    </div>
  );
}
