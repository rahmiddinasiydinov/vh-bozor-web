import type { Metadata } from 'next';
import Link from 'next/link';
import { btnSun } from '@/components/ui';
import { PageHeader } from '@/components/PageHeader';

export const metadata: Metadata = {
  alternates: { canonical: '/xavfsiz-savdo' },
  title: 'Xavfsiz savdo',
  description: "Hayvon sotib olish va sotishda aldanmaslik uchun oddiy qoidalar: ko'rmasdan to'lamang, sog'lig'ini tekshiring, hujjatlarini so'rang.",
};

const BUYER = [
  {
    title: "Oldindan pul o'tkazmang",
    text: "«Zaklad», «bron» yoki «yo'l haqi» deb oldindan pul so'rashsa, ehtiyot bo'ling. Hayvonni ko'rib, qo'lingizga olgandan keyin to'lang.",
  },
  {
    title: "Hayvonni o'zingiz ko'ring",
    text: "Rasm va video eski yoki boshqa hayvonniki bo'lishi mumkin. Uchrashib, e'londagi hayvon aynan shu ekanini tekshiring.",
  },
  {
    title: "Sog'lig'ini tekshiring",
    text: "Yurishi, ishtahasi, ko'zi va burnini kuzating. Imkon bo'lsa, veterinar bilan boring yoki uni ko'rsating.",
  },
  {
    title: "Hujjat va emlashni so'rang",
    text: "Emlangan bo'lsa, qachon va nimaga qarshi ekanini so'rang. Kelib chiqishini bilish uchun egasi bilan gaplashing.",
  },
  {
    title: 'Narxni solishtiring',
    text: "Shu turdagi va vazndagi boshqa e'lonlar narxiga qarang. Juda arzon narx ko'pincha tuzoq bo'ladi.",
  },
  {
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
      <PageHeader title="Xavfsiz savdo" />

      <div className="mx-auto max-w-4xl px-4 md:px-6">
        <section className="mt-8">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Xaridor uchun</h2>
          <ul className="mt-2 border-b border-line">
            {BUYER.map((t) => (
              <li key={t.title} className="border-t border-line py-5">
                <h3 className="text-xl font-semibold">{t.title}</h3>
                <p className="mt-1.5 max-w-[64ch] text-[17px] leading-relaxed text-muted">{t.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">Sotuvchi uchun</h2>
          <ul className="mt-2 border-b border-line">
            {SELLER.map((t) => (
              <li key={t.title} className="border-t border-line py-5">
                <h3 className="text-xl font-semibold">{t.title}</h3>
                <p className="mt-1.5 max-w-[64ch] text-[17px] leading-relaxed text-muted">{t.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14 flex flex-wrap items-center justify-between gap-5 rounded-[20px] bg-grass-800 p-7 md:p-10">
          <p className="text-2xl font-bold text-white md:text-[28px]">Shubhali tuyulsa, bitimdan voz keching</p>
          <Link href="/elonlar" className={btnSun}>
            E&apos;lonlarga qaytish
          </Link>
        </section>
      </div>
    </>
  );
}
