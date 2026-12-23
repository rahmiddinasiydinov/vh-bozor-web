import type { Metadata } from 'next';
import { wrap } from '@/components/ui';
import { getMeta } from '@/lib/api';
import { Cabinet } from './Cabinet';

export const metadata: Metadata = { title: "Mening e'lonlarim", robots: { index: false } };

export default async function CabinetPage() {
  const meta = await getMeta();
  return (
    <div className={`${wrap} pt-5 md:pt-10`} data-app>
      <Cabinet categories={meta.all} />
    </div>
  );
}
