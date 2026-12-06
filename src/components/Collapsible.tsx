import type { ReactNode } from 'react';

/**
 * A section that folds with an arrow, on the native <details>: works without JavaScript and
 * keeps the browser's own keyboard and screen reader behaviour.
 */
export function Collapsible({
  title,
  value,
  defaultOpen = false,
  className = '',
  children,
}: {
  title: ReactNode;
  /** The current choice, shown next to the arrow while folded (e.g. "Andijon"). */
  value?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details open={defaultOpen} className={`group/fold ${className}`}>
      <summary className="flex cursor-pointer list-none items-center gap-3 select-none [&::-webkit-details-marker]:hidden">
        <span className="shrink-0 whitespace-nowrap">{title}</span>
        {/* The choice takes what room is left and is cut short before the title ever wraps. */}
        <span className="min-w-0 flex-1 truncate text-right font-bold text-grass-700 group-open/fold:invisible">{value}</span>
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-wood-50 text-wood-600 transition-transform duration-200 group-open/fold:rotate-180">
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </summary>
      {children}
    </details>
  );
}
