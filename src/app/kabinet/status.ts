import type { OwnStatus } from '@/lib/types';

/** Status of the owner's listings: the word and its colour (text and dot). */
export const STATUS: Record<OwnStatus, { label: string; text: string; dot: string }> = {
  draft: { label: 'Qoralama', text: 'text-wood-800', dot: 'bg-wood-800' },
  pending: { label: 'Tekshirilmoqda', text: 'text-[#8a5a00]', dot: 'bg-[#8a5a00]' },
  approved: { label: 'Sotuvda', text: 'text-grass-700', dot: 'bg-grass-700' },
  rejected: { label: 'Rad etildi', text: 'text-[#a8261b]', dot: 'bg-[#a8261b]' },
  sold: { label: 'Sotildi', text: 'text-muted', dot: 'bg-muted' },
  withdrawn: { label: 'Qaytarib olingan', text: 'text-muted', dot: 'bg-muted' },
  deleted: { label: "O'chirilgan", text: 'text-muted', dot: 'bg-muted' },
};

/** Hidden from the site by the owner: shown as its own state. */
export const HIDDEN = { label: 'Yashirin', text: 'text-wood-800', dot: 'bg-wood-800' };
