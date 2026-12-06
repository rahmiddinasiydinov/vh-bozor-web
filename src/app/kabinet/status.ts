import type { OwnStatus } from '@/lib/types';

/** Status badge of the owner's listings: label and colours. */
export const STATUS: Record<OwnStatus, { label: string; tone: string }> = {
  draft: { label: '📝 Qoralama', tone: 'bg-wood-100 text-wood-800' },
  pending: { label: '⏳ Tekshirilmoqda', tone: 'bg-sun-200 text-wood-800' },
  approved: { label: '✅ Sotuvda', tone: 'bg-grass-50 text-grass-800' },
  rejected: { label: '❌ Rad etilgan', tone: 'bg-red-50 text-red-700' },
  sold: { label: '🔴 Sotildi', tone: 'bg-wood-100 text-wood-700' },
  withdrawn: { label: '↩️ Qaytarib olingan', tone: 'bg-wood-50 text-wood-500' },
  deleted: { label: "🗑 O'chirilgan", tone: 'bg-wood-50 text-wood-500' },
};
