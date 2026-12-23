import Link from 'next/link';

/** The wooden sign, cropped from the logo; its background is the page colour, so it sits without a box. */
export function Logo({ className = 'h-14' }: { className?: string }) {
  return (
    <Link href="/" aria-label="Vodiy Hayvon Bozor, bosh sahifa" className="block shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-sign.jpg" alt="Vodiy Hayvon Bozor" width={500} height={272} className={`block w-auto ${className}`} />
    </Link>
  );
}
