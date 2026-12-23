'use client';
import { useState } from 'react';

const ShareIcon = () => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6.5h14V13" />
  </svg>
);

/** Shares the page with the phone's own share sheet; elsewhere copies the link. */
export function ShareButton({ title, className, iconOnly }: { title: string; className: string; iconOnly?: boolean }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The user closed the share sheet, or the clipboard is not allowed: nothing to do.
    }
  };
  return (
    <button type="button" onClick={share} aria-label={iconOnly ? 'Ulashish' : undefined} className={className}>
      <ShareIcon />
      {!iconOnly && <span aria-live="polite">{copied ? 'Havola nusxalandi' : 'Ulashish'}</span>}
    </button>
  );
}
