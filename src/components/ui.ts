// Shared class strings of the design: one container, one card surface, three buttons, one field.

/** Page container: 1120px, 16px gutters on phones and 24px from tablets up. */
export const wrap = 'mx-auto w-full max-w-[1120px] px-4 md:px-6';

/** White card on the cream page: listing rows, the price panel, the posting form. */
export const surface = 'rounded-[20px] border border-line bg-white shadow-card';

const btn = 'press inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl px-[22px] font-semibold disabled:opacity-60';
/** Main action. */
export const btnGreen = `${btn} bg-grass-700 text-white hover:bg-grass-800`;
/** Only for "E'lon berish". */
export const btnSun = `${btn} bg-sun-400 text-ink hover:bg-sun-300`;
export const btnGhost = `${btn} border-[1.5px] border-wood-800 text-wood-800 hover:bg-wood-50`;
export const btnDark = `${btn} bg-ink text-white`;
/** Underlined text action inside rows. */
export const linkBtn = 'min-h-11 px-1 font-medium text-grass-700 underline hover:text-ink disabled:opacity-50';

export const field =
  'h-[54px] w-full rounded-xl border-[1.5px] border-[#b79b78] bg-white px-4 text-[17px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted focus-visible:border-grass-700 focus-visible:ring-3 focus-visible:ring-grass-200 disabled:opacity-50';

/** Animal type chip; the chosen one is filled wood brown. */
export const chip = (on: boolean) =>
  `press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-4 font-medium whitespace-nowrap ${
    on ? 'border-wood-800 bg-wood-800 text-white' : 'border-line text-ink hover:border-wood-300'
  }`;

export const h1 = 'text-[clamp(1.875rem,3.4vw,2.75rem)] leading-[1.12] font-bold tracking-[-0.02em] text-balance';

/** Goods type tabs (Hayvonlar, Yem-xashak): the chosen one is bold with a green line under it. */
export const tabs = 'no-scrollbar -mx-4 flex gap-6 overflow-x-auto border-b border-line px-4 md:mx-0 md:gap-7 md:px-0';
export const tab = (on: boolean) =>
  `flex min-h-12 shrink-0 items-center border-b-[3px] px-0.5 text-[17px] whitespace-nowrap ${
    on ? 'border-grass-700 font-bold text-ink' : 'border-transparent text-muted hover:text-ink'
  }`;
