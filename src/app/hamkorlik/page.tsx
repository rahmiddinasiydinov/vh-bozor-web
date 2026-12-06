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
  { icon: '📣', title: 'Reklama' },
  { icon: '🩺', title: 'Veterinarlar' },
  { icon: '🌾', title: 'Yem va dori sotuvchilar' },
  { icon: '🚚', title: 'Hayvon tashish' },
];

export default function PartnershipPage() {
  return (
    <>
      <PageHeader title="Hamkorlik" />

      <div className="mx-auto max-w-4xl px-4">
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {TYPES.map((t) => (
            <li
              key={t.title}
              className="flex flex-col items-center gap-3 rounded-3xl border border-wood-100 bg-white px-3 py-6 text-center shadow-card"
            >
              <span className="grid size-16 place-items-center rounded-2xl bg-grass-50 text-4xl" aria-hidden>
                {t.icon}
              </span>
              <span className="font-display text-lg leading-tight font-semibold text-wood-800">{t.title}</span>
            </li>
          ))}
        </ul>

        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold text-wood-800 max-sm:text-center">Bog&apos;lanish</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={ADMIN_URL}
              target="_blank"
              rel="noreferrer"
              className="press flex items-center gap-4 rounded-2xl bg-[#229ED9] p-5 text-white shadow-card"
            >
              <TelegramIcon width={28} height={28} />
              <span className="flex-1">
                <span className="block text-lg font-bold">Telegram</span>
                <span className="block font-semibold text-white/85">@vhb_admin</span>
              </span>
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="press flex items-center gap-4 rounded-2xl bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] p-5 text-white shadow-card"
            >
              <InstagramIcon width={28} height={28} />
              <span className="flex-1">
                <span className="block text-lg font-bold">Instagram</span>
                <span className="block font-semibold text-white/85">@vodiy_hayvon_bozor</span>
              </span>
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
