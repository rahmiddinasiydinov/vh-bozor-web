'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { GoodsIcon } from '@/components/GoodsIcon';
import { CheckIcon, CloseIcon, PlayIcon, TelegramIcon } from '@/components/icons';
import { btnDark, btnGhost, btnGreen, field, surface } from '@/components/ui';
import { SubscribeGate } from '@/components/SubscribeGate';
import { TelegramLogin } from '@/components/TelegramLogin';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { API_URL, BOT_URL, CHANNEL_URL } from '@/lib/config';
import { formatPhone, formatPrice, groupDigits, shortPrice } from '@/lib/format';
import type { Currency, DetailField, Meta, OwnListing } from '@/lib/types';

// Same limits as the backend (src/listings/rules.ts there).
const MAX_MEDIA = 10;
const MAX_SHORT_TEXT = 40;
const DESCRIPTION_MAX = 500;
const MAX_PHOTO_MB = 10;
const MAX_VIDEO_MB = 20;
/** Photos are shrunk in the browser first: faster on village mobile internet, and Telegram resizes anyway. */
const PHOTO_EDGE = 2048;

const BREED_EXAMPLES: Record<string, string> = {
  buqa: 'Gereford, Simmental',
  sigir: 'Golshtin, Simmental',
  buzoq: 'Gereford, Golshtin',
  qoy: 'Hisori, Edilboy',
  echki: 'Zaanen, Nubiy',
  ot: 'Qorabayir, Axaltaka',
  parranda: 'Brama, Leggorn',
  mushuk: 'Britan, Shotland',
  it: 'Alabay, Ovcharka',
};

const DETAIL_LABELS: Record<DetailField, { label: string; placeholder: (c: string) => string }> = {
  breed: { label: 'Zoti', placeholder: (c) => `Masalan: ${BREED_EXAMPLES[c] ?? 'mahalliy'}` },
  age: { label: 'Yoshi', placeholder: () => 'Masalan: 1.5 yosh, 8 oylik' },
  weight: { label: 'Vazni', placeholder: () => 'Masalan: 350 kg' },
  height: { label: "Bo'yi", placeholder: () => 'Masalan: 140 sm' },
};

type Upload = {
  key: string;
  /** A new file from this device; absent for a file the listing already has. */
  file?: File;
  /** A file the listing already has (editing), kept by its id. */
  existingId?: number;
  type: 'photo' | 'video';
  preview: string;
  progress: number;
  token?: string;
  error?: string;
};

type FieldErrors = Partial<Record<string, string>>;

export function ListingForm({ meta }: { meta: Meta }) {
  const { me } = useAuth();

  if (me === undefined) return <div className="mt-8 h-96 animate-pulse rounded-[20px] bg-wood-100" aria-label="Yuklanmoqda" />;
  if (me === null) {
    return (
      <div className={`${surface} mt-8 p-8 text-center`}>
        <p className="text-2xl font-bold">Avval kiring</p>
        <p className="mt-2 text-muted">E&apos;lon berish uchun Telegram orqali kirasiz. Parol kerak emas.</p>
        <div className="mt-6">
          <TelegramLogin />
        </div>
      </div>
    );
  }
  if (!me.user.registered) return <NeedBot />;
  if (me.user.banned) {
    return <p className="mt-8 rounded-2xl bg-red-50 p-6 font-semibold text-red-800">Siz e&apos;lon bera olmaysiz.</p>;
  }
  return <Form meta={meta} userPhone={me.user.phone} />;
}

function NeedBot() {
  const { refresh } = useAuth();
  return (
    <div className="mt-8 rounded-[20px] bg-sun-200 p-8">
      <p className="text-2xl font-bold">Bir marta ro&apos;yxatdan o&apos;ting</p>
      <p className="mt-2">Botda telefon raqamingizni yuboring, keyin shu yerga qayting.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href={BOT_URL} target="_blank" rel="noreferrer" className={btnGreen}>
          <TelegramIcon width={18} height={18} /> Botni ochish
        </a>
        <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className={btnGhost}>
          Kanalga obuna
        </a>
        <button onClick={() => void refresh()} className={btnGhost}>
          Tekshirish
        </button>
      </div>
    </div>
  );
}

/** A file counts once it is uploaded or already belongs to the listing. */
const ready = (u: Upload) => Boolean(u.token || u.existingId);

/**
 * The posting form; with `editing`, the same form prefilled for an own listing.
 * A live listing's files are its channel album and can't change; a rejected one's can.
 */
export function Form({ meta, userPhone, editing }: { meta: Meta; userPhone: string | null; editing?: OwnListing }) {
  const e0 = editing;
  const live = e0?.status === 'approved';
  const [category, setCategory] = useState(e0?.category ?? '');
  /** Goods type on screen; a chosen category always belongs to it. */
  const [sectionSlug, setSectionSlug] = useState(
    () => (meta.sections.find((s) => s.categories.some((c) => c.slug === e0?.category)) ?? meta.sections[0]).slug,
  );
  const [unit, setUnit] = useState(e0?.unit ?? '');
  const [region, setRegion] = useState(e0?.region ?? '');
  const [district, setDistrict] = useState(e0?.district ?? '');
  const [uploads, setUploads] = useState<Upload[]>(
    () => e0?.media.map((m) => ({ key: `m${m.id}`, existingId: m.id, type: m.type, preview: `${API_URL}${m.url}`, progress: 1 })) ?? [],
  );
  const [quantity, setQuantity] = useState(e0?.quantity ? String(e0.quantity) : '');
  const [pricePerItem, setPricePerItem] = useState(e0?.pricePerItem ?? false);
  const [currency, setCurrency] = useState<Currency>(e0?.currency ?? 'UZS');
  const [price, setPrice] = useState(e0 ? groupDigits(String(e0.price)) : '');
  const [details, setDetails] = useState<Partial<Record<DetailField, string>>>(() => ({
    breed: e0?.breed ?? undefined,
    age: e0?.age ?? undefined,
    weight: e0?.weight ?? undefined,
    height: e0?.height ?? undefined,
  }));
  const [description, setDescription] = useState(e0?.description ?? '');
  const ownPhone = Boolean(userPhone) && (!e0 || samePhone(e0.phone, userPhone!));
  const [otherPhone, setOtherPhone] = useState(!ownPhone);
  const [phone, setPhone] = useState(e0 && !ownPhone ? formatPhone(e0.phone) : '');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  /** Not subscribed: a new listing waits as a draft (its id); an edit just waits to be sent again. */
  const [gate, setGate] = useState<{ draftId?: number } | null>(null);
  /** Phones show one step at a time; from tablets up the whole form is on the page. */
  const [step, setStep] = useState(0);
  const router = useRouter();

  const section = meta.sections.find((s) => s.slug === sectionSlug) ?? meta.sections[0];
  const cat = section.categories.find((c) => c.slug === category);
  /** Goods sold by measure: the seller picks a unit and the price is always for one unit. */
  const measured = section.units.length > 0;
  const minPrice = (measured ? section.units.find((u) => u.name === unit)?.minPriceUzs : undefined) ?? section.minPriceUzs;
  const reg = meta.regions.find((r) => r.slug === region);
  const qty = Number(quantity) || 0;
  const uploading = uploads.some((u) => !ready(u) && !u.error);

  // Object URLs for previews are released when the form goes away.
  const uploadsRef = useRef(uploads);
  useEffect(() => {
    uploadsRef.current = uploads;
  }, [uploads]);
  useEffect(() => () => uploadsRef.current.forEach((u) => u.file && URL.revokeObjectURL(u.preview)), []);

  const patchUpload = (key: string, patch: Partial<Upload>) =>
    setUploads((list) => list.map((u) => (u.key === key ? { ...u, ...patch } : u)));

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const room = MAX_MEDIA - uploads.length;
    const picked = [...files].slice(0, room);
    const added: Upload[] = [];
    for (const file of picked) {
      const type = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'photo' : null;
      if (!type) continue;
      const u: Upload = { key: crypto.randomUUID(), file, type, preview: URL.createObjectURL(file), progress: 0 };
      if (type === 'video' && file.size > MAX_VIDEO_MB * 1024 * 1024) u.error = `Video ${MAX_VIDEO_MB} MB dan katta`;
      added.push(u);
    }
    setUploads((list) => [...list, ...added]);
    setErrors((e) => ({ ...e, media: files.length > room ? `Ko'pi bilan ${MAX_MEDIA} ta fayl.` : undefined }));
    for (const u of added) if (!u.error) void send(u);
  };

  const send = async (u: Upload) => {
    if (!u.file) return;
    patchUpload(u.key, { error: undefined, progress: 0 });
    try {
      const file = u.type === 'photo' ? await shrinkPhoto(u.file) : u.file;
      if (u.type === 'photo' && file.size > MAX_PHOTO_MB * 1024 * 1024) throw new Error(`Rasm ${MAX_PHOTO_MB} MB dan katta`);
      const token = await uploadFile(file, (p) => patchUpload(u.key, { progress: p }));
      patchUpload(u.key, { token, progress: 1 });
    } catch (err) {
      patchUpload(u.key, { error: err instanceof Error ? err.message : 'Yuklanmadi' });
    }
  };

  const remove = (key: string) =>
    setUploads((list) => {
      const u = list.find((x) => x.key === key);
      if (u?.file) URL.revokeObjectURL(u.preview);
      return list.filter((x) => x.key !== key);
    });

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (!cat) e.category = measured ? 'Turini tanlang.' : 'Hayvon turini tanlang.';
    if (!reg) e.region = 'Viloyatni tanlang.';
    else if (!district) e.district = 'Tuman yoki shaharni tanlang.';
    if (!live && !uploads.some(ready)) e.media = 'Kamida bitta rasm yuklang.';
    if (measured && !section.units.some((u) => u.name === unit)) e.unit = "O'lchovni tanlang.";
    if (quantity && (!Number.isInteger(qty) || qty < 1 || qty > section.maxQuantity)) {
      e.quantity = `${measured ? 'Miqdori' : 'Soni'} 1 dan ${groupDigits(String(section.maxQuantity))} gacha bo'lsin.`;
    }
    const p = Number(price.replace(/\D/g, ''));
    if (!p) e.price = 'Narxni yozing.';
    else if (currency === 'UZS' && p < minPrice) e.price = "Juda kam. So'mda to'liq yozing yoki valyutani $ qiling.";
    if (description.trim() && description.trim().length < 3) e.description = 'Tavsif juda qisqa.';
    if (otherPhone && !/^(?:\+?998)?[2-9]\d{8}$/.test(phone.replace(/[\s\-().]/g, ''))) {
      e.phone = "Raqam noto'g'ri. Masalan: +998 90 123 45 67";
    }
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSubmitError(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      setStep(STEP_OF[first] ?? LAST_STEP);
      // After the step with the mistake is on screen.
      requestAnimationFrame(() => document.querySelector(`[data-field="${first}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    if (uploading) return setSubmitError('Fayllar yuklanib bo\'lishini kuting.');
    setSubmitting(true);
    try {
      await post();
    } catch (err) {
      if (err instanceof RequestError && err.code === 'not_subscribed') return setGate({});
      if (err instanceof RequestError && err.code.startsWith('invalid_')) {
        setErrors({ [err.code.slice('invalid_'.length)]: err.message });
      }
      setSubmitError(err instanceof RequestError ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setSubmitting(false);
    }
  };

  /** Phones: "Davom etish" checks only what this step asked. */
  const next = () => {
    const here = Object.fromEntries(Object.entries(validate()).filter(([k]) => STEP_OF[k] === step));
    setErrors(here);
    if (Object.keys(here).length) return;
    setStep(step + 1);
    window.scrollTo({ top: 0 });
  };

  /** Posts the form; a "draft" answer means it was kept until the user subscribes. */
  const post = async () => {
    const res = await apiFetch<{ id: number; status?: string }>(editing ? `/api/my/listings/${editing.id}/edit` : '/api/listings', {
        method: 'POST',
        body: JSON.stringify({
          category,
          region,
          district,
          ...Object.fromEntries((cat?.details ?? []).map((d) => [d, details[d]?.trim() ?? ''])),
          quantity: quantity || null,
          unit: measured ? unit : undefined,
          pricePerItem: measured || (qty > 1 && pricePerItem),
          price: price.replace(/\D/g, ''),
          currency,
          description: description.trim(),
          // Editing sends the chosen number either way, so switching back to one's own number works.
          phone: otherPhone ? phone : editing ? (userPhone ?? undefined) : undefined,
          media: live ? undefined : uploads.filter(ready).map((u) => u.existingId ?? u.token),
        }),
      });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (res.status === 'draft') return setGate({ draftId: res.id });
    setGate(null);
    setDone(res.id);
  };

  /** "Tekshirish": a draft is sent as is; an edit is posted again from the still filled-in form. */
  const recheck = async () => {
    if (gate?.draftId) {
      const res = await apiFetch<{ id: number }>(`/api/my/listings/${gate.draftId}/submit`, { method: 'POST' });
      setGate(null);
      setDone(res.id);
    } else await post();
  };

  if (done) return editing ? <EditDone id={done} live={live} /> : <Done id={done} />;
  if (gate) return <SubscribeGate onCheck={recheck} />;

  const num = Number(price.replace(/\D/g, '')) || 0;
  /** "28 000" typed where 28 000 000 was meant: the commonest mistake on the site. */
  const low = !measured && currency === 'UZS' && num >= 10 && num < 1_000_000;
  const submitLabel = submitting
    ? 'Yuborilmoqda…'
    : uploading
      ? 'Fayllar yuklanmoqda…'
      : live
        ? 'Tahrirni yuborish'
        : editing
          ? 'Tuzatib qayta yuborish'
          : 'Tekshiruvga yuborish';
  const on = (n: number) => (step === n ? '' : 'max-md:hidden');
  const thumb = 'relative aspect-square overflow-hidden rounded-xl bg-wood-100';
  const mediaGrid = 'grid grid-cols-3 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(130px,1fr))]';

  return (
    <form onSubmit={submit} noValidate data-steps className="md:mt-8 md:rounded-[20px] md:border md:border-line md:bg-white md:px-8 md:pt-1 md:pb-8 md:shadow-card">
      {/* phones: where you are in the five steps */}
      <div className="flex items-center gap-3 pt-3.5 md:hidden">
        <button type="button" aria-label="Orqaga" onClick={() => (step > 0 ? setStep(step - 1) : router.back())} className="-ml-3 grid size-12 place-items-center">
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m15 5-7 7 7 7" />
          </svg>
        </button>
        <div role="img" aria-label={`${LAST_STEP + 1} qadamdan ${step + 1}-qadam`} className="flex flex-1 gap-1.5">
          {Array.from({ length: LAST_STEP + 1 }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-grass-700' : 'bg-line'}`} />
          ))}
        </div>
        <span className="text-muted">
          {step + 1} / {LAST_STEP + 1}
        </span>
      </div>

      <Section title="Nima sotasiz?" error={errors.category} field="category" className={on(0)}>
        {meta.sections.length > 1 && (
          <div className="mb-4 md:max-w-sm">
            <Segmented
              label="Bo'lim"
              value={section.slug}
              onChange={(v) => {
                if (v === section.slug) return;
                setSectionSlug(v);
                // The other goods type has its own categories, measures and questions.
                setCategory('');
                setUnit('');
                setPricePerItem(false);
                setErrors({});
              }}
              options={meta.sections.map((s) => ({ value: s.slug, label: s.name }))}
            />
          </div>
        )}
        <div role="group" aria-label={section.name} className="grid grid-cols-2 gap-2.5 md:flex md:flex-wrap md:gap-2">
          {section.categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => {
                setCategory(c.slug);
                setErrors((e) => ({ ...e, category: undefined }));
              }}
              className={`press flex min-h-16 items-center gap-2.5 rounded-[14px] border-[1.5px] px-3 text-left text-lg leading-tight font-semibold md:min-h-12 md:gap-1.5 md:rounded-full md:pr-4 md:pl-2.5 md:text-[17px] md:font-medium ${
                category === c.slug ? 'border-wood-800 bg-wood-800 text-white' : 'border-line bg-white md:bg-transparent'
              }`}
            >
              <GoodsIcon slug={c.slug} className="size-10 md:size-7" />
              {c.name}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Qayerda?" error={errors.region ?? errors.district} field="region" className={on(1)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Viloyat"
            value={region}
            onChange={(v) => {
              setRegion(v);
              setDistrict('');
              setErrors((e) => ({ ...e, region: undefined, district: undefined }));
            }}
          >
            <option value="">Tanlang</option>
            {meta.regions.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.name} viloyati
              </option>
            ))}
          </Select>
          <Select
            label="Tuman yoki shahar"
            value={district}
            disabled={!reg}
            onChange={(v) => {
              setDistrict(v);
              setErrors((e) => ({ ...e, district: undefined }));
            }}
          >
            <option value="">{reg ? 'Tanlang' : 'Avval viloyat'}</option>
            {reg?.districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
      </Section>

      {live ? (
        <Section title="Rasm va video" className={on(2)}>
          <div className={mediaGrid}>
            {uploads.map((u, i) => (
              <div key={u.key} className={thumb}>
                {u.type === 'photo' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={u.preview} alt={`${i + 1}-rasm`} className="size-full object-cover" />
                ) : (
                  <>
                    <video src={`${u.preview}#t=0.1`} muted playsInline preload="metadata" className="size-full object-cover" />
                    <PlayIcon className="absolute top-2 left-2 text-white drop-shadow" />
                  </>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-muted">Sotuvdagi e&apos;lonning rasmlarini o&apos;zgartirib bo&apos;lmaydi.</p>
        </Section>
      ) : (
        <Section title="Rasm va video" error={errors.media} field="media" className={on(2)}>
          <div className={mediaGrid}>
            {uploads.map((u, i) => (
              <div key={u.key} className={thumb}>
                {u.type === 'photo' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={u.preview} alt={`${i + 1}-rasm`} className="size-full object-cover" />
                ) : (
                  <>
                    <video src={u.preview} muted playsInline className="size-full object-cover" />
                    <PlayIcon className="absolute top-2 left-2 text-white drop-shadow" />
                  </>
                )}
                {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-white px-1.5 py-0.5 text-[13px] font-semibold text-ink">Asosiy</span>}
                {!ready(u) && !u.error && (
                  <div className="absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-white/70">
                    <div className="h-full rounded-full bg-grass-700 transition-[width]" style={{ width: `${Math.max(8, u.progress * 100)}%` }} />
                  </div>
                )}
                {ready(u) && (
                  <span className="absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-full bg-grass-700 text-white">
                    <CheckIcon width={14} height={14} strokeWidth={3} />
                  </span>
                )}
                {u.error && (
                  <button type="button" onClick={() => void send(u)} className="absolute inset-0 grid place-items-center bg-red-900/75 p-2 text-center text-[13px] font-semibold text-white">
                    {u.error}
                    <span className="underline">Qayta urinish</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(u.key)}
                  aria-label={`${i + 1}-faylni olib tashlash`}
                  className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-white text-ink"
                >
                  <CloseIcon width={16} height={16} strokeWidth={2.4} />
                </button>
              </div>
            ))}
            {uploads.length < MAX_MEDIA && (
              <label className="press flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-wood-800 text-center font-medium focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-grass-700">
                <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="3.5" y="7" width="17" height="12.5" rx="2.5" />
                  <path d="M8.5 7 10 4.5h4L15.5 7" />
                  <circle cx="12" cy="13" r="3.2" />
                </svg>
                Qo&apos;shish
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>
          <p className="mt-3 text-muted">Birinchi rasm asosiy bo&apos;ladi. {MAX_MEDIA} tagacha.</p>
        </Section>
      )}

      <Section title="Narxi" phoneTitle="Narxi qancha?" error={errors.unit ?? errors.price ?? errors.quantity} field="price" className={on(3)}>
        {measured && (
          <div className="mb-4" data-field="unit">
            <Label>O&apos;lchov</Label>
            <Segmented
              label="O'lchov"
              value={unit}
              onChange={(v) => {
                setUnit(v);
                setErrors((x) => ({ ...x, unit: undefined }));
              }}
              options={section.units.map((u) => ({ value: u.name, label: u.name }))}
            />
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <Label>
              {measured ? `1 ${unit || "o'lchov"} narxi` : qty > 1 && pricePerItem ? '1 tasining narxi' : qty > 1 ? `${qty} tasi uchun` : 'Narxi'},{' '}
              {currency === 'UZS' ? "so'mda" : 'dollarda'}
            </Label>
            <input
              inputMode="numeric"
              value={price}
              onChange={(e) => {
                setPrice(groupDigits(e.target.value));
                setErrors((x) => ({ ...x, price: undefined }));
              }}
              placeholder={measured ? '' : currency === 'UZS' ? '12 000 000' : '1 500'}
              className={`${field} h-[72px]! text-[30px]! font-bold! md:h-16! md:text-2xl!`}
            />
          </label>
          <div>
            <Label>Valyuta</Label>
            <Segmented
              label="Valyuta"
              value={currency}
              onChange={setCurrency}
              options={[
                { value: 'UZS', label: "so'm" },
                { value: 'USD', label: '$' },
              ]}
            />
          </div>
        </div>
        {low && (
          <div role="status" className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-xl bg-sun-200 p-4">
            <span className="flex-[1_1_200px]">
              <strong>Narx {shortPrice(num, 'UZS')} bo&apos;lib chiqyapti.</strong> Nollari kam emasmi?
            </span>
            <button type="button" onClick={() => setPrice(groupDigits(String(num * 1000)))} className={`${btnDark} min-h-11! px-4!`}>
              {formatPrice(num * 1000, 'UZS')}
            </button>
          </div>
        )}
        {!low && num > 0 && <p className="mt-3 font-semibold text-grass-700 md:hidden">Xaridor ko&apos;radi: {shortPrice(num, currency)}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <Label>{measured ? `Miqdori${unit ? `, ${unit}` : ''}` : 'Soni'}</Label>
            <input
              inputMode="numeric"
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value.replace(/\D/g, '').slice(0, String(section.maxQuantity).length));
                setErrors((x) => ({ ...x, quantity: undefined }));
              }}
              placeholder={measured ? '' : '1'}
              className={`${field} md:h-16!`}
            />
          </label>
          {!measured && qty > 1 && (
            <div>
              <Label>Narx kim uchun?</Label>
              <Segmented
                label="Narx kim uchun?"
                value={pricePerItem ? 'one' : 'all'}
                onChange={(v) => setPricePerItem(v === 'one')}
                options={[
                  { value: 'all', label: `${qty} tasi uchun` },
                  { value: 'one', label: '1 tasi uchun' },
                ]}
              />
            </div>
          )}
        </div>
      </Section>

      <Section title="Tavsif" error={errors.description} field="description" className={on(4)}>
        {cat && cat.details.length > 0 && (
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            {cat.details.map((d) => (
              <label key={d} className="block" data-field={d}>
                <Label>{DETAIL_LABELS[d].label}</Label>
                <input
                  value={details[d] ?? ''}
                  maxLength={MAX_SHORT_TEXT}
                  onChange={(e) => setDetails((x) => ({ ...x, [d]: e.target.value }))}
                  placeholder={DETAIL_LABELS[d].placeholder(cat.slug)}
                  className={field}
                />
                {errors[d] && <p className="mt-1 font-semibold text-red-700">{errors[d]}</p>}
              </label>
            ))}
          </div>
        )}
        <label className="block">
          <Label>Qo&apos;shimcha</Label>
          <textarea
            value={description}
            maxLength={DESCRIPTION_MAX}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={`${field} h-[120px]! resize-y py-3.5! leading-normal`}
            placeholder={measured ? 'Masalan: yangi, quruq, yetkazib berish bor.' : "Masalan: sog'lom, emlangan, kuniga 15 litr sut beradi."}
          />
        </label>
        {description.length > DESCRIPTION_MAX - 100 && (
          <p className="mt-1 text-right text-muted">
            {description.length} / {DESCRIPTION_MAX}
          </p>
        )}
      </Section>

      <Section title="Telefon" error={errors.phone} field="phone" className={on(4)}>
        {userPhone && !otherPhone && <p className="text-xl font-semibold">{formatPhone(userPhone)}</p>}
        {otherPhone && (
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            aria-label="Telefon raqami"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((x) => ({ ...x, phone: undefined }));
            }}
            placeholder="+998 90 123 45 67"
            className={field}
          />
        )}
        {userPhone && (
          <button
            type="button"
            onClick={() => {
              setOtherPhone(!otherPhone);
              setErrors((x) => ({ ...x, phone: undefined }));
            }}
            className="mt-1 min-h-11 font-medium text-grass-700 underline"
          >
            {otherPhone ? `O'z raqamim: ${formatPhone(userPhone)}` : 'Boshqa raqam yozish'}
          </button>
        )}
      </Section>

      {submitError && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{submitError}</p>}
      <button type="submit" disabled={submitting} className={`${btnGreen} mt-7 min-h-16! w-full text-[19px] max-md:hidden`}>
        {submitLabel}
      </button>

      {/* phones: one button under the thumb, "next" until the last step */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-cream px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] md:hidden">
        {step < LAST_STEP ? (
          <button type="button" onClick={next} className={`${btnGreen} min-h-[60px]! w-full text-lg`}>
            Davom etish
          </button>
        ) : (
          <button type="submit" disabled={submitting} className={`${btnGreen} min-h-[60px]! w-full text-lg`}>
            {submitLabel}
          </button>
        )}
      </div>
      <div className="h-28 md:hidden" aria-hidden />
    </form>
  );
}

/** Which phone step asks for each field (see validate()). */
const STEP_OF: Record<string, number> = { category: 0, region: 1, district: 1, media: 2, unit: 3, price: 3, quantity: 3, breed: 4, age: 4, weight: 4, height: 4, description: 4, phone: 4 };
const LAST_STEP = 4;

/** Same number, whatever the spacing or +998 prefix. */
const samePhone = (a: string, b: string) => a.replace(/\D/g, '').slice(-9) === b.replace(/\D/g, '').slice(-9);

function EditDone({ id, live }: { id: number; live: boolean }) {
  return (
    <div className={`${surface} mt-8 p-8 text-center`}>
      <p className="text-2xl font-bold">{live ? 'Tahrir moderatorga yuborildi' : "E'lon qayta yuborildi"}</p>
      <p className="mt-2 text-muted">Javob Telegramga keladi.</p>
      <Link href={`/kabinet/elon/${id}`} className={`${btnGreen} mt-6`}>
        E&apos;longa qaytish
      </Link>
    </div>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => <span className="mb-2 block font-medium">{children}</span>;

function Section({
  title,
  phoneTitle,
  error,
  field: name,
  className = '',
  children,
}: {
  title: string;
  /** Phones show one section per screen, so its title can be the question itself. */
  phoneTitle?: string;
  error?: string;
  field?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset data-field={name} className={`min-w-0 border-line pt-7 md:border-b md:py-7 ${className}`}>
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-6 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] md:mb-4 md:text-[21px] md:tracking-normal" aria-hidden>
        {phoneTitle ? (
          <>
            <span className="md:hidden">{phoneTitle}</span>
            <span className="max-md:hidden">{title}</span>
          </>
        ) : (
          title
        )}
      </h2>
      {children}
      {error && (
        <p className="mt-3 font-semibold text-red-700" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Select({ label, value, onChange, disabled, children }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={field}>
        {children}
      </select>
    </label>
  );
}

function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="flex h-[54px] rounded-xl bg-[#f1e6d4] p-1 md:h-16" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-[9px] px-5 whitespace-nowrap ${value === o.value ? 'bg-white font-semibold' : ''}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Done({ id }: { id: number }) {
  return (
    <div className={`${surface} mt-8 p-8 text-center`}>
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-grass-700 text-white">
        <CheckIcon width={34} height={34} strokeWidth={3} />
      </span>
      <h2 className="mt-5 text-[28px] leading-tight font-bold">{id}-son e&apos;lon yuborildi</h2>
      <p className="mt-2 text-muted">Moderator tekshiradi. Javob Telegramga keladi.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/kabinet" className={btnGreen}>
          Mening e&apos;lonlarim
        </Link>
        <Link href="/elonlar" className={btnGhost}>
          E&apos;lonlarni ko&apos;rish
        </Link>
      </div>
    </div>
  );
}

/** Uploads one file with progress; resolves to the backend's signed receipt. */
function uploadFile(file: File, onProgress: (p: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/api/uploads`);
    const token = window.localStorage.getItem('vhb.token');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let body: { token?: string; message?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // falls through
      }
      if (xhr.status >= 200 && xhr.status < 300 && body.token) resolve(body.token);
      else reject(new Error(body.message ?? 'Yuklanmadi'));
    };
    xhr.onerror = () => reject(new Error("Internet aloqasi yo'q"));
    const form = new FormData();
    form.append('file', file);
    xhr.send(form);
  });
}

const SERVER_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Scales a big photo down to PHOTO_EDGE px JPEG, and turns other formats (iPhone HEIC) into JPEG.
 * Small JPEG/PNG/WEBP, and anything the browser can't decode, pass as they are.
 */
async function shrinkPhoto(file: File): Promise<File> {
  if (file.size < 1.5 * 1024 * 1024 && SERVER_PHOTO_TYPES.includes(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

