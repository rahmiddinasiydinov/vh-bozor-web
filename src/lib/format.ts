import type { Currency } from './types';

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Full price, as in the channel post: "12 500 000 so'm", "$1 500". */
export const formatPrice = (price: number, currency: Currency) =>
  currency === 'USD' ? `$${group(price)}` : `${group(price)} so'm`;

/** Compact price for cards: "12,5 mln so'm", "800 ming so'm", "$1 500". Same as the bot's shortPrice. */
export function shortPrice(price: number, currency: Currency) {
  if (currency === 'USD') return `$${group(price)}`;
  if (price >= 1_000_000) {
    const m = Math.round(price / 100_000) / 10;
    return `${String(m).replace('.', ',')} mln so'm`;
  }
  if (price >= 1_000 && price % 1_000 === 0) return `${group(price / 1_000)} ming so'm`;
  return `${group(price)} so'm`;
}

/** "1 kg uchun" for goods sold by measure; "1 tasi uchun" / "hammasi uchun" when there are several animals. */
export const priceNote = (quantity: number | null, pricePerItem: boolean, unit?: string | null) =>
  unit ? `1 ${unit} uchun` : quantity && quantity > 1 ? (pricePerItem ? '1 tasi uchun' : 'hammasi uchun') : null;

/** "500 kg", "5 ta". */
export const amount = (quantity: number | null | undefined, unit?: string | null) =>
  quantity ? `${group(quantity)} ${unit || 'ta'}` : null;

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

/** Tashkent time (UTC+5, no DST): "2-dekabr, 14:05". */
export function formatDate(iso: string | null, withTime = false) {
  if (!iso) return '';
  const t = new Date(new Date(iso).getTime() + 5 * 60 * 60 * 1000);
  const date = `${t.getUTCDate()}-${MONTHS[t.getUTCMonth()]}`;
  if (!withTime) return date;
  const hh = String(t.getUTCHours()).padStart(2, '0');
  const mm = String(t.getUTCMinutes()).padStart(2, '0');
  return `${date}, ${hh}:${mm}`;
}

/** "+998901234567" -> "+998 90 123 45 67". */
export const formatPhone = (phone: string) =>
  phone.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4');

/** "12 000 000" while typing a price; digits only underneath. */
export const groupDigits = (value: string) => group(Number(value.replace(/\D/g, '')) || 0).replace(/^0$/, '');
