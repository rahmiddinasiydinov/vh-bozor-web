import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 pt-20 text-center">
      <p className="text-6xl" aria-hidden>
        🐑
      </p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-wood-800">Sahifa topilmadi</h1>
      <p className="mt-2 text-wood-600">E&apos;lon olib tashlangan yoki manzil noto&apos;g&apos;ri bo&apos;lishi mumkin.</p>
      <Link href="/elonlar" className="press mt-6 inline-block rounded-xl bg-grass-600 px-5 py-3 font-bold text-white">
        E&apos;lonlarga qaytish
      </Link>
    </div>
  );
}
