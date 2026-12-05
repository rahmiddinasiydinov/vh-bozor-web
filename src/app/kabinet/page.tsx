import type { Metadata } from 'next';
import { Cabinet } from './Cabinet';

export const metadata: Metadata = { title: "Mening e'lonlarim", robots: { index: false } };

export default function CabinetPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8">
      <Cabinet />
    </div>
  );
}
