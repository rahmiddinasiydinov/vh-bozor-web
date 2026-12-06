import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader, StepBadge } from '@/components/PageHeader';
import { TelegramIcon } from '@/components/icons';
import { BOT_URL, CHANNEL_URL } from '@/lib/config';

export const metadata: Metadata = {
  alternates: { canonical: '/qanday-ishlaydi' },
  title: 'Qanday ishlaydi',
  description: "Vodiy Hayvon Bozorda e'lon berish va hayvon sotib olish: qadamlar, moderatsiya va ko'p so'raladigan savollar.",
};

const SELLER = [
  {
    title: "Bir marta ro'yxatdan o'ting",
    text: "Telegram botimizda /start bosing, telefon raqamingizni yuboring va kanalga obuna bo'ling. Saytga ham shu Telegram hisobingiz bilan kirasiz.",
  },
  {
    title: "E'lonni to'ldiring",
    text: "Saytda yoki botda: hayvon turi, viloyat va tuman, 1–10 ta rasm yoki video, narx. Zoti, yoshi, vazni va tavsif ixtiyoriy, lekin xaridorlar aynan shularni so'raydi.",
  },
  {
    title: 'Moderator tekshiradi',
    text: "E'lon moderatorlar guruhiga boradi. Tasdiqlansa, Telegram kanal va saytda chiqadi. Rad etilsa, sababi botga keladi.",
  },
  {
    title: "Xaridor sizga qo'ng'iroq qiladi",
    text: "E'londa sizning raqamingiz turadi. Sotib bo'lgach, «Mening e'lonlarim»da «Sotildi» deb belgilang: kanaldagi post ham o'zgaradi.",
  },
];

const BUYER = [
  { title: "E'lonlarni ko'ring", text: "Hayvon turi, viloyat, tuman va narx bo'yicha saralang. Yangi e'lonlar kanalga ham chiqadi." },
  { title: "Egasiga qo'ng'iroq qiling", text: "Har bir e'londa sotuvchining raqami bor. Savollaringizni so'rang va narxni kelishing." },
  { title: "Ko'rib, keyin to'lang", text: 'Hayvonni o\'z ko\'zingiz bilan ko\'ring. Oldindan pul o\'tkazmang.' },
];

const FAQ = [
  { q: "E'lon berish pullikmi?", a: "Yo'q, e'lon berish bepul." },
  {
    q: 'Qaysi hududlar uchun?',
    a: "Hozircha Farg'ona vodiysining uchta viloyati: Andijon, Farg'ona va Namangan.",
  },
  { q: "Kuniga nechta e'lon berish mumkin?", a: "Bir kunda bitta e'lon. Rad etilgan e'lonni botda tuzatib, qayta yuborish mumkin." },
  {
    q: 'Qanday rasm va video yuklash mumkin?',
    a: "1 tadan 10 tagacha fayl: rasm (JPG, PNG, WEBP, 10 MB gacha) yoki video (MP4, MOV, saytda 20 MB gacha). Birinchi rasm e'lonning asosiy rasmi bo'ladi.",
  },
  {
    q: "E'lon nega rad etilishi mumkin?",
    a: "Moderator sababini yozadi va u botga keladi. «Mening e'lonlarim» bo'limida e'lonni tuzatib, qayta yuborasiz.",
  },
  {
    q: "Chiqqan e'lonni o'zgartirsa bo'ladimi?",
    a: "Ha, botdagi «Mening e'lonlarim» orqali matnni o'zgartirish mumkin. O'zgarish ham moderatorga boradi; rasmlar o'zgarmaydi.",
  },
  {
    q: "Hayvon sotilsa nima qilaman?",
    a: "Saytdagi kabinetda yoki botda «Sotildi» deb belgilang. Kanaldagi postda «SOTILDI» yozuvi paydo bo'ladi.",
  },
  {
    q: 'Nega telefon raqam va kanal obunasi kerak?',
    a: "Raqam e'londagi aloqa uchun, obuna esa e'lon beruvchilar haqiqiy odamlar bo'lishi uchun. Bot faqat o'z raqamingizni qabul qiladi.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        title="Qanday ishlaydi"
      />

      <div className="mx-auto max-w-4xl px-4">
        <section className="mt-12">
          <h2 className="max-sm:text-center font-display text-3xl font-semibold text-wood-800">Sotuvchi uchun</h2>
          <ol className="mt-6 space-y-4">
            {SELLER.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-2xl border border-wood-100 bg-white p-5 shadow-card max-sm:flex-col max-sm:items-center max-sm:text-center sm:p-6">
                <StepBadge n={i + 1} />
                <div>
                  <h3 className="font-display text-xl font-semibold text-wood-800">{s.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-wood-600">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2 max-sm:justify-center">
            <Link href="/elon-berish" className="press rounded-xl bg-sun-400 px-5 py-3 font-bold text-wood-900 hover:bg-sun-300">
              Saytda e&apos;lon berish
            </Link>
            <a
              href={BOT_URL}
              target="_blank"
              rel="noreferrer"
              className="press inline-flex items-center gap-2 rounded-xl border border-wood-200 bg-white px-5 py-3 font-bold text-wood-700 hover:bg-wood-50"
            >
              <TelegramIcon width={18} height={18} className="text-[#229ED9]" /> Botda e&apos;lon berish
            </a>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="max-sm:text-center font-display text-3xl font-semibold text-wood-800">Xaridor uchun</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {BUYER.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-wood-100 bg-white p-5 shadow-card max-sm:flex max-sm:flex-col max-sm:items-center max-sm:text-center sm:p-6">
                <StepBadge n={i + 1} />
                <h3 className="mt-4 font-display text-xl font-semibold text-wood-800">{s.title}</h3>
                <p className="mt-1.5 leading-relaxed text-wood-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2 max-sm:justify-center">
            <Link href="/elonlar" className="press rounded-xl bg-grass-600 px-5 py-3 font-bold text-white hover:bg-grass-700">
              E&apos;lonlarni ko&apos;rish
            </Link>
            <a
              href={CHANNEL_URL}
              target="_blank"
              rel="noreferrer"
              className="press inline-flex items-center gap-2 rounded-xl border border-wood-200 bg-white px-5 py-3 font-bold text-wood-700 hover:bg-wood-50"
            >
              <TelegramIcon width={18} height={18} className="text-[#229ED9]" /> Kanalga obuna
            </a>
          </div>
        </section>

        <section className="mt-16" id="savollar">
          <h2 className="max-sm:text-center font-display text-3xl font-semibold text-wood-800">Ko&apos;p so&apos;raladigan savollar</h2>
          <div className="mt-6 divide-y divide-wood-100 overflow-hidden rounded-2xl border border-wood-100 bg-white shadow-card">
            {FAQ.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-wood-800 hover:bg-wood-50 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-wood-50 text-wood-500 transition-transform duration-200 group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-wood-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
