import type { Metadata } from 'next';
import Link from 'next/link';
import { btnGhost, btnGreen, btnSun } from '@/components/ui';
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
      <PageHeader title="Qanday ishlaydi" />

      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <section className="mt-8">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Sotuvchi uchun</h2>
          <Steps items={SELLER} />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/elon-berish" className={btnSun}>
              Saytda e&apos;lon berish
            </Link>
            <a href={BOT_URL} target="_blank" rel="noreferrer" className={btnGhost}>
              <TelegramIcon width={18} height={18} /> Botda e&apos;lon berish
            </a>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Xaridor uchun</h2>
          <Steps items={BUYER} />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/elonlar" className={btnGreen}>
              E&apos;lonlarni ko&apos;rish
            </Link>
            <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className={btnGhost}>
              <TelegramIcon width={18} height={18} /> Kanalga obuna
            </a>
          </div>
        </section>

        <section className="mt-14" id="savollar">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Ko&apos;p so&apos;raladigan savollar</h2>
          <div className="mt-2 border-b border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-t border-line">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-2xl font-normal text-muted transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="max-w-[64ch] pb-5 text-[17px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="mt-2 border-b border-line">
      {items.map((s, i) => (
        <li key={s.title} className="flex gap-4 border-t border-line py-5">
          <StepBadge n={i + 1} />
          <div>
            <h3 className="text-xl font-semibold">{s.title}</h3>
            <p className="mt-1.5 max-w-[64ch] text-[17px] leading-relaxed text-muted">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
