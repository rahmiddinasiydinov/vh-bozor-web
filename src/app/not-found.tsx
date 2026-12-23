import Link from 'next/link';
import { btnGreen, h1 } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-start px-4 pt-20" data-app>
      <h1 className={h1}>Sahifa topilmadi</h1>
      <p className="mt-3 text-lg text-muted">Havola eskirgan yoki xato yozilgan.</p>
      <Link href="/elonlar" className={`${btnGreen} mt-6`}>
        E&apos;lonlarga qaytish
      </Link>
    </div>
  );
}
