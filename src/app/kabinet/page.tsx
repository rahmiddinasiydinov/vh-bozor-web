import type { Metadata } from 'next';
import { getMeta } from '@/lib/api';
import { Cabinet } from './Cabinet';

export const metadata: Metadata = { title: "Mening e'lonlarim", robots: { index: false } };

export default async function CabinetPage() {
  const meta = await getMeta();
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <Cabinet categories={meta.categories} />
    </div>
  );
}
