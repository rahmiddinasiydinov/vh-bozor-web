import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';

export const metadata: Metadata = {
  title: 'Xavfsiz savdo',
  description: "Hayvon sotib olish va sotishda aldanmaslik uchun oddiy qoidalar: ko'rmasdan to'lamang, sog'lig'ini tekshiring, hujjatlarini so'rang.",
};

const BUYER = [
  {
    icon: '💸',
    title: "Oldindan pul o'tkazmang",
    text: "«Zaklad», «bron» yoki «yo'l haqi» deb oldindan pul so'rashsa, ehtiyot bo'ling. Hayvonni ko'rib, qo'lingizga olgandan keyin to'lang.",
  },
  {
    icon: '👀',
    title: "Hayvonni o'zingiz ko'ring",
    text: "Rasm va video eski yoki boshqa hayvonniki bo'lishi mumkin. Uchrashib, e'londagi hayvon aynan shu ekanini tekshiring.",
  },
  {
    icon: '🩺',
    title: "Sog'lig'ini tekshiring",
    text: "Yurishi, ishtahasi, ko'zi va burnini kuzating. Imkon bo'lsa, veterinar bilan boring yoki uni ko'rsating.",
  },
  {
    icon: '📄',
    title: "Hujjat va emlashni so'rang",
    text: "Emlangan bo'lsa, qachon va nimaga qarshi ekanini so'rang. Kelib chiqishini bilish uchun egasi bilan gaplashing.",
  },
  {
    icon: '⚖️',
    title: 'Narxni solishtiring',
    text: "Shu turdagi va vazndagi boshqa e'lonlar narxiga qarang. Juda arzon narx ko'pincha tuzoq bo'ladi.",
  },
  {
    icon: '🚚',
    title: "Olib ketishni oldindan kelishing",
    text: "Kim olib ketadi, qachon va kim to'laydi: bularni pul berishdan oldin aniq kelishib oling.",
  },
];

const SELLER = [
  { title: "Rasmni o'zingiz oling", text: "Hayvonni yorug' joyda, yon tomondan to'liq tushiring. Haqiqiy rasm xaridorga ishonch beradi." },
  { title: "Ma'lumotni to'g'ri yozing", text: 'Yoshi, vazni va kasalliklari haqida rost yozing: baribir uchrashuvda ma\'lum bo\'ladi.' },
  { title: "Pulni qo'lingizga oling", text: "Hayvonni pul to'liq kelgandan keyin bering. Soxta to'lov skrinshotlariga ishonmang: hisobingizni o'zingiz tekshiring." },
  { title: "Sotilgach belgilang", text: "«Sotildi» deb belgilasangiz, sizni boshqa qo'ng'iroqlar bezovta qilmaydi." },
];

export default function SafetyPage() {
  return (
    <>
      <PageHeader
        kicker="Aldanmaslik uchun"
        title="Xavfsiz savdo"
        lead="Moderator har bir e'lonni ko'rib chiqadi, lekin pul va hayvon sizning qo'lingizdan o'tadi. Shu oddiy qoidalar sizni ko'p muammodan saqlaydi."
      />

      <div className="mx-auto max-w-5xl px-4">
        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold text-wood-800">Xaridor uchun</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BUYER.map((t) => (
              <li key={t.title} className="rounded-2xl border border-wood-100 bg-white p-6 shadow-card">
                <span className="grid size-12 place-items-center rounded-xl bg-grass-50 text-2xl" aria-hidden>
                  {t.icon}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-wood-800">{t.title}</h3>
                <p className="mt-1.5 leading-relaxed text-wood-600">{t.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <h2 className="font-display text-3xl font-semibold text-wood-800">Sotuvchi uchun</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {SELLER.map((t) => (
              <li key={t.title} className="flex gap-4 rounded-2xl border border-wood-100 bg-white p-6 shadow-card">
                <span className="mt-1 size-3 shrink-0 rounded-full bg-sun-400" aria-hidden />
                <div>
                  <h3 className="font-display text-xl font-semibold text-wood-800">{t.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-wood-600">{t.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="wood mt-16 rounded-3xl px-6 py-10 text-center shadow-sign sm:px-10">
          <p className="font-display text-2xl font-semibold text-white sm:text-3xl">
            Shubhali tuyulsa, <span className="text-sun-300">bitimdan voz keching</span>
          </p>
          <p className="mx-auto mt-3 max-w-xl text-wood-100/85">
            Shoshiltirish, oldindan pul so&apos;rash va uchrashuvdan qochish — aldovning odatiy belgilari.
          </p>
          <Link href="/elonlar" className="press mt-6 inline-block rounded-xl bg-sun-400 px-6 py-3 font-bold text-wood-900 hover:bg-sun-300">
            E&apos;lonlarga qaytish
          </Link>
        </section>
      </div>
    </>
  );
}
