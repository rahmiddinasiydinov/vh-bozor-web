'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CloseIcon, ImageIcon, PlayIcon, TelegramIcon } from '@/components/icons';
import { TelegramLogin } from '@/components/TelegramLogin';
import { apiFetch, RequestError, useAuth } from '@/lib/auth';
import { API_URL, BOT_URL, CHANNEL_URL } from '@/lib/config';
import { formatPhone, groupDigits } from '@/lib/format';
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

  if (me === undefined) return <div className="mt-8 h-96 animate-pulse rounded-3xl bg-wood-100" aria-label="Yuklanmoqda" />;
  if (me === null) {
    return (
      <div className="mt-8 rounded-3xl border border-wood-100 bg-white p-8 text-center shadow-card">
        <p className="font-display text-2xl font-semibold text-wood-800">Avval kiring</p>
        <p className="mx-auto mt-2 max-w-md text-wood-600">
          E&apos;lon Telegram hisobingizga bog&apos;lanadi: moderator javobi va xaridorlar xabari botga keladi.
        </p>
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
    <div className="mt-8 rounded-3xl border border-sun-400 bg-sun-200/50 p-8">
      <p className="font-display text-2xl font-semibold text-wood-800">Bir marta ro&apos;yxatdan o&apos;ting</p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-wood-700">
        <li>Botni oching va /start bosing.</li>
        <li>«Telefon raqamni yuborish» tugmasini bosing.</li>
        <li>
          <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className="font-bold text-grass-700 underline">
            Kanalga
          </a>{' '}
          obuna bo&apos;ling.
        </li>
      </ol>
      <div className="mt-5 flex flex-wrap gap-2">
        <a
          href={BOT_URL}
          target="_blank"
          rel="noreferrer"
          className="press inline-flex items-center gap-2 rounded-xl bg-[#229ED9] px-4 py-2.5 font-bold text-white"
        >
          <TelegramIcon width={18} height={18} /> Botni ochish
        </a>
        <button onClick={() => void refresh()} className="press rounded-xl border border-wood-300 bg-white px-4 py-2.5 font-bold text-wood-700">
          Tayyor, tekshirish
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

  const cat = meta.categories.find((c) => c.slug === category);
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
    if (!cat) e.category = 'Hayvon turini tanlang.';
    if (!reg) e.region = 'Viloyatni tanlang.';
    else if (!district) e.district = 'Tuman yoki shaharni tanlang.';
    if (!live && !uploads.some(ready)) e.media = 'Kamida bitta rasm yuklang.';
    if (quantity && (!Number.isInteger(qty) || qty < 1 || qty > 10_000)) e.quantity = "Soni 1 dan 10 000 gacha bo'lsin.";
    const p = Number(price.replace(/\D/g, ''));
    if (!p) e.price = 'Narxni yozing.';
    else if (currency === 'UZS' && p < 10_000) e.price = "Juda kam. So'mda to'liq yozing (12 000 000) yoki valyutani $ qiling.";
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
      document.querySelector(`[data-field="${Object.keys(e)[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (uploading) return setSubmitError('Fayllar yuklanib bo\'lishini kuting.');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ id: number }>(editing ? `/api/my/listings/${editing.id}/edit` : '/api/listings', {
        method: 'POST',
        body: JSON.stringify({
          category,
          region,
          district,
          ...Object.fromEntries((cat?.details ?? []).map((d) => [d, details[d]?.trim() ?? ''])),
          quantity: quantity || null,
          pricePerItem: qty > 1 && pricePerItem,
          price: price.replace(/\D/g, ''),
          currency,
          description: description.trim(),
          // Editing sends the chosen number either way, so switching back to one's own number works.
          phone: otherPhone ? phone : editing ? (userPhone ?? undefined) : undefined,
          media: live ? undefined : uploads.filter(ready).map((u) => u.existingId ?? u.token),
        }),
      });
      setDone(res.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof RequestError && err.code.startsWith('invalid_')) {
        setErrors({ [err.code.slice('invalid_'.length)]: err.message });
      }
      setSubmitError(err instanceof RequestError ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) return editing ? <EditDone id={done} live={live} /> : <Done id={done} />;

  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-6">
      <Section n={1} title="Hayvon turi" error={errors.category} field="category">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {meta.categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => {
                setCategory(c.slug);
                setErrors((e) => ({ ...e, category: undefined }));
              }}
              className={`press flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 font-bold transition-colors ${
                category === c.slug ? 'border-grass-600 bg-grass-50 text-grass-800' : 'border-wood-100 bg-white text-wood-700 hover:border-wood-200'
              }`}
            >
              <span className="text-3xl" aria-hidden>
                {c.emoji}
              </span>
              {c.name}
            </button>
          ))}
        </div>
      </Section>

      <Section n={2} title="Manzil" error={errors.region ?? errors.district} field="region">
        <div className="grid gap-3 sm:grid-cols-2">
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
            label="Tuman / shahar"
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
        <Section n={3} title="Rasm va video" hint="Rasmlar kanaldagi postning bir qismi, ularni o'zgartirib bo'lmaydi.">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {uploads.map((u, i) => (
              <div key={u.key} className="relative aspect-square overflow-hidden rounded-2xl bg-wood-100">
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
        </Section>
      ) : (
      <Section
        n={3}
        title="Rasm va video"
        hint={`1–${MAX_MEDIA} ta. Hayvon to'liq ko'rinsin: yon tomondan, yorug' joyda.`}
        error={errors.media}
        field="media"
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {uploads.map((u, i) => (
            <div key={u.key} className="relative aspect-square overflow-hidden rounded-2xl bg-wood-100">
              {u.type === 'photo' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u.preview} alt={`${i + 1}-rasm`} className="size-full object-cover" />
              ) : (
                <>
                  <video src={u.preview} muted playsInline className="size-full object-cover" />
                  <PlayIcon className="absolute top-2 left-2 text-white drop-shadow" />
                </>
              )}
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 rounded-md bg-sun-400 px-1.5 py-0.5 text-[11px] font-bold text-wood-900">
                  Asosiy
                </span>
              )}
              {!ready(u) && !u.error && (
                <div className="absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-white/60">
                  <div className="h-full rounded-full bg-grass-600 transition-[width]" style={{ width: `${Math.max(8, u.progress * 100)}%` }} />
                </div>
              )}
              {ready(u) && (
                <span className="absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-full bg-grass-600 text-white">
                  <CheckIcon width={14} height={14} strokeWidth={3} />
                </span>
              )}
              {u.error && (
                <button
                  type="button"
                  onClick={() => void send(u)}
                  className="absolute inset-0 grid place-items-center bg-red-900/70 p-2 text-center text-xs font-bold text-white"
                >
                  {u.error}
                  <span className="underline">Qayta urinish</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(u.key)}
                aria-label={`${i + 1}-faylni olib tashlash`}
                className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75"
              >
                <CloseIcon width={14} height={14} strokeWidth={2.6} />
              </button>
            </div>
          ))}
          {uploads.length < MAX_MEDIA && (
            <label className="press flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-wood-300 bg-white text-center text-sm font-bold text-wood-600 hover:border-grass-600 hover:text-grass-700 focus-within:ring-3 focus-within:ring-sun-400">
              <ImageIcon width={28} height={28} />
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
      </Section>
      )}

      <Section n={4} title="Narx" error={errors.price ?? errors.quantity} field="price">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-wood-600">
              {qty > 1 && pricePerItem ? '1 tasining narxi' : 'Narxi'}
            </span>
            <input
              inputMode="numeric"
              value={price}
              onChange={(e) => {
                setPrice(groupDigits(e.target.value));
                setErrors((x) => ({ ...x, price: undefined }));
              }}
              placeholder={currency === 'UZS' ? '12 000 000' : '1 500'}
              className={`${input} font-display text-2xl font-semibold`}
            />
          </label>
          <div className="block">
            <span className="mb-1 block text-sm font-bold text-wood-600">Valyuta</span>
            <div className="flex h-14 rounded-xl bg-wood-100 p-1" role="radiogroup" aria-label="Valyuta">
              {(['UZS', 'USD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={currency === c}
                  onClick={() => setCurrency(c)}
                  className={`flex-1 rounded-lg px-5 font-bold transition-colors ${currency === c ? 'bg-white text-wood-900 shadow-sm' : 'text-wood-500'}`}
                >
                  {c === 'UZS' ? "so'm" : '$'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-wood-600">Soni (ixtiyoriy)</span>
            <input
              inputMode="numeric"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value.replace(/\D/g, '').slice(0, 5))}
              placeholder="1"
              className={input}
            />
          </label>
          {qty > 1 && (
            <div>
              <span className="mb-1 block text-sm font-bold text-wood-600">Narx kim uchun?</span>
              <div className="flex h-14 rounded-xl bg-wood-100 p-1">
                {[
                  { v: false, label: `${qty} tasi uchun` },
                  { v: true, label: '1 tasi uchun' },
                ].map((o) => (
                  <button
                    key={String(o.v)}
                    type="button"
                    aria-pressed={pricePerItem === o.v}
                    onClick={() => setPricePerItem(o.v)}
                    className={`flex-1 rounded-lg px-2 text-[15px] font-bold transition-colors ${pricePerItem === o.v ? 'bg-white text-wood-900 shadow-sm' : 'text-wood-500'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {cat && (
        <Section n={5} title="Ma'lumotlar" hint="Ixtiyoriy, lekin xaridorlar shularni so'raydi.">
          <div className="grid gap-3 sm:grid-cols-2">
            {cat.details.map((d) => (
              <label key={d} className="block" data-field={d}>
                <span className="mb-1 block text-sm font-bold text-wood-600">{DETAIL_LABELS[d].label}</span>
                <input
                  value={details[d] ?? ''}
                  maxLength={MAX_SHORT_TEXT}
                  onChange={(e) => setDetails((x) => ({ ...x, [d]: e.target.value }))}
                  placeholder={DETAIL_LABELS[d].placeholder(cat.slug)}
                  className={input}
                />
                {errors[d] && <p className="mt-1 text-sm font-semibold text-red-700">{errors[d]}</p>}
              </label>
            ))}
          </div>
        </Section>
      )}

      <Section n={cat ? 6 : 5} title="Tavsif" hint="Ixtiyoriy: sog'lom, emlangan, sutli va hokazo." error={errors.description} field="description">
        <textarea
          value={description}
          maxLength={DESCRIPTION_MAX}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className={`${input} h-auto py-3 leading-relaxed`}
          placeholder="Masalan: sog'lom, emlangan, kuniga 15 litr sut beradi."
        />
        <p className="mt-1 text-right text-sm text-wood-500">
          {description.length} / {DESCRIPTION_MAX}
        </p>
      </Section>

      <Section n={cat ? 7 : 6} title="Telefon" error={errors.phone} field="phone">
        {userPhone && (
          <div className="flex flex-wrap gap-2">
            <Radio checked={!otherPhone} onClick={() => setOtherPhone(false)}>
              {formatPhone(userPhone)}
            </Radio>
            <Radio checked={otherPhone} onClick={() => setOtherPhone(true)}>
              Boshqa raqam
            </Radio>
          </div>
        )}
        {otherPhone && (
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((x) => ({ ...x, phone: undefined }));
            }}
            placeholder="+998 90 123 45 67"
            className={`${input} mt-3`}
          />
        )}
      </Section>

      <div className="safe-bottom sticky bottom-0 -mx-4 border-t border-wood-100 bg-cream/95 px-4 pt-4 backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        {submitError && <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">{submitError}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="press w-full rounded-2xl bg-grass-600 py-4 font-display text-xl font-semibold text-white shadow-[0_3px_0_0_var(--color-grass-800)] hover:bg-grass-700 disabled:opacity-60"
        >
          {submitting
            ? 'Yuborilmoqda…'
            : uploading
              ? 'Fayllar yuklanmoqda…'
              : live
                ? 'Tahrirni moderatorga yuborish'
                : editing
                  ? 'Tuzatib qayta yuborish'
                  : 'Moderatorga yuborish'}
        </button>
        <p className="mt-2 text-center text-sm text-wood-500">
          {live
            ? "Kanaldagi post moderator tasdiqlagandan keyin o'zgaradi."
            : "Yuborish bilan e'lon to'g'ri ekanini tasdiqlaysiz."}
        </p>
      </div>
    </form>
  );
}

/** Same number, whatever the spacing or +998 prefix. */
const samePhone = (a: string, b: string) => a.replace(/\D/g, '').slice(-9) === b.replace(/\D/g, '').slice(-9);

function EditDone({ id, live }: { id: number; live: boolean }) {
  return (
    <div className="mt-8 rounded-3xl border border-wood-100 bg-white p-8 text-center shadow-card">
      <p className="text-5xl" aria-hidden>
        ✏️
      </p>
      <p className="mt-3 font-display text-2xl font-semibold text-wood-800">
        {live ? 'Tahrir moderatorga yuborildi' : "E'lon qayta yuborildi"}
      </p>
      <p className="mx-auto mt-2 max-w-md text-wood-600">
        {live
          ? "Tasdiqlansa, saytdagi e'lon va kanaldagi post yangilanadi. Javob botga keladi."
          : "Moderator ko'rib chiqadi; javob botga keladi."}
      </p>
      <Link href={`/kabinet/elon/${id}`} className="press mt-6 inline-block rounded-xl bg-grass-600 px-5 py-3 font-bold text-white hover:bg-grass-700">
        E&apos;longa qaytish
      </Link>
    </div>
  );
}

const input =
  'h-14 w-full rounded-xl border border-wood-200 bg-white px-4 text-[17px] text-wood-900 outline-none placeholder:text-wood-300 focus-visible:border-grass-600 focus-visible:ring-3 focus-visible:ring-grass-200';

function Section({
  n,
  title,
  hint,
  error,
  field,
  children,
}: {
  n: number;
  title: string;
  hint?: string;
  error?: string;
  field?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset
      data-field={field}
      className={`rounded-3xl border bg-white p-5 shadow-card sm:p-6 ${error ? 'border-red-300' : 'border-wood-100'}`}
    >
      <legend className="sr-only">{title}</legend>
      <div className="mb-4 flex items-center gap-3">
        <span className="wood grid size-8 shrink-0 place-items-center rounded-lg font-display font-bold text-sun-300">{n}</span>
        <div>
          <h2 className="font-display text-xl leading-tight font-semibold text-wood-800">{title}</h2>
          {hint && <p className="text-sm text-wood-500">{hint}</p>}
        </div>
      </div>
      {children}
      {error && <p className="mt-3 text-[15px] font-semibold text-red-700">{error}</p>}
    </fieldset>
  );
}

function Select({
  label,
  value,
  onChange,
  disabled,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-wood-600">{label}</span>
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${input} font-semibold disabled:opacity-50`}>
        {children}
      </select>
    </label>
  );
}

function Radio({ checked, onClick, children }: { checked: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={`press flex items-center gap-2 rounded-xl border-2 px-4 py-3 font-bold ${
        checked ? 'border-grass-600 bg-grass-50 text-grass-800' : 'border-wood-100 text-wood-700'
      }`}
    >
      <span className={`grid size-5 place-items-center rounded-full border-2 ${checked ? 'border-grass-600' : 'border-wood-300'}`}>
        {checked && <span className="size-2.5 rounded-full bg-grass-600" />}
      </span>
      {children}
    </button>
  );
}

function Done({ id }: { id: number }) {
  return (
    <div className="mt-8 rounded-3xl border border-grass-200 bg-white p-8 text-center shadow-card">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-grass-600 text-white">
        <CheckIcon width={34} height={34} strokeWidth={3} />
      </span>
      <h2 className="mt-5 font-display text-3xl font-semibold text-wood-800">E&apos;lon #{id} yuborildi</h2>
      <p className="mx-auto mt-2 max-w-md leading-relaxed text-wood-600">
        Moderator tekshirgach, e&apos;lon kanal va saytda chiqadi. Javob Telegram botga keladi.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/kabinet" className="press rounded-xl bg-grass-600 px-5 py-3 font-bold text-white">
          Mening e&apos;lonlarim
        </Link>
        <Link href="/elonlar" className="press rounded-xl border border-wood-200 bg-white px-5 py-3 font-bold text-wood-700">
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

