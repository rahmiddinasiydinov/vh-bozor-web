import { btnGhost, btnGreen } from '@/components/ui';
import type { Metadata } from 'next';
import { PageHeader } from '@/components/PageHeader';
import { InstagramIcon, TelegramIcon } from '@/components/icons';
import { ADMIN_URL, INSTAGRAM_URL } from '@/lib/config';

export const metadata: Metadata = {
  alternates: { canonical: '/hamkorlik' },
  title: 'Hamkorlik',
  description: "Vodiy Hayvon Bozor bilan hamkorlik: reklama, veterinarlar, yem va dori sotuvchilar, hayvon tashish.",
};

/** Partnership kinds confirmed by the VHB team; add here only what they confirm. */
const TYPES = [
  { title: 'Reklama' },
  { title: 'Veterinarlar' },
  { title: 'Yem va dori sotuvchilar' },
  { title: 'Hayvon tashish' },
];

export default function PartnershipPage() {
  return (
    <>
      <PageHeader title="Hamkorlik" />

      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <p className="mt-3 text-lg text-muted">Kimlar bilan ishlaymiz:</p>
        <ul className="mt-4 border-b border-line">
          {TYPES.map((t) => (
            <li key={t.title} className="border-t border-line py-4 text-xl font-semibold">
              {t.title}
            </li>
          ))}
        </ul>

        <section className="mt-12">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Bog&apos;lanish</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={ADMIN_URL} target="_blank" rel="noreferrer" className={btnGreen}>
              <TelegramIcon width={20} height={20} /> Telegram: @compute_admin
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className={btnGhost}>
              <InstagramIcon width={20} height={20} /> Instagram: @vodiy_hayvon_bozor
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
