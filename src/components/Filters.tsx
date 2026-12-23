'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { Meta, Stats } from '@/lib/types';
import { GoodsIcon } from './GoodsIcon';
import { CloseIcon, FilterIcon, SearchIcon } from './icons';
import { btnGreen, chip, field, h1, tab, tabs, wrap } from './ui';

const SORTS = [
  { value: 'new', label: 'Avval yangilari', short: 'Yangi' },
  { value: 'cheap', label: 'Avval arzonlari', short: 'Arzon' },
  { value: 'expensive', label: 'Avval qimmatlari', short: 'Qimmat' },
];

type Apply = (changes: Record<string, string | null>) => void;

/**
 * The catalog page around its list: title and order, animal chips, and the filters. The filters
 * are a side column on computers, one bar on tablets, and a bottom sheet behind the pinned
 * "Saralash" button on phones. Every change rewrites the URL, so a filtered list can be shared.
 */
export function Catalog({ meta, stats, total, children }: { meta: Meta; stats: Stats; total: number; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [sheet, setSheet] = useState(false);

  const get = (k: string) => params.get(k) ?? '';
  const region = meta.regions.find((r) => r.slug === get('region'));
  const sort = get('sort') || 'new';
  // The category decides the goods type; without one, ?section does.
  const section =
    meta.sections.find((s) => (get('category') ? s.categories.some((c) => c.slug === get('category')) : s.slug === get('section'))) ?? meta.sections[0];

  const apply: Apply = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete('page');
    const s = next.toString();
    startTransition(() => router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false }));
  };

  // What is narrowing the list now, each removable with one tap.
  const active: { label: string; clear: Record<string, null> }[] = [];
  if (get('q')) active.push({ label: `"${get('q')}"`, clear: { q: null } });
  if (region) active.push({ label: region.name, clear: { region: null, district: null } });
  if (get('district')) active.push({ label: get('district'), clear: { district: null } });
  if (get('min') || get('max')) active.push({ label: 'Narx', clear: { min: null, max: null, currency: null } });
  if (get('sold')) active.push({ label: 'Sotilganlari bilan', clear: { sold: null } });

  const controls = { meta, stats, get, apply };

  return (
    <div className={`${wrap} pt-5 md:pt-10`} data-app>
      <div className="flex items-baseline justify-between gap-x-6 gap-y-3 md:items-end">
        <div className="max-md:flex max-md:flex-1 max-md:items-baseline max-md:justify-between">
          <h1 className={h1}>E&apos;lonlar</h1>
          <p className="text-muted md:mt-2 md:text-lg" aria-live="polite">
            {pending ? 'Yuklanmoqda…' : `${total} ta e'lon`}
          </p>
        </div>
        <div className="flex items-center gap-x-5 max-md:hidden">
          <SearchBox get={get} apply={apply} className="w-[220px] lg:w-[300px]" />
          <label className="flex items-center gap-2.5 text-muted">
            Tartib
            <SortSelect value={sort} apply={apply} className="h-12! w-auto! px-3!" />
          </label>
        </div>
      </div>

      {/* phones: pinned while the list scrolls */}
      <div className="sticky top-0 z-30 -mx-4 mt-3 flex gap-2 border-b border-line bg-cream px-4 pt-[calc(0.25rem+env(safe-area-inset-top,0px))] pb-2.5 md:hidden">
        <button
          type="button"
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
          className="press flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-[1.5px] border-wood-800 font-semibold"
        >
          <FilterIcon /> Saralash
          {active.length > 0 && (
            <span className="grid h-[22px] min-w-[22px] place-items-center rounded-full bg-grass-700 px-1 text-sm text-white">{active.length}</span>
          )}
        </button>
        <SortSelect value={sort} apply={apply} className="h-12! flex-1 px-2.5! text-base! font-semibold!" />
      </div>

      {meta.sections.length > 1 && (
        <div role="group" aria-label="Bo'lim" className={`${tabs} mt-1 md:mt-4`}>
          {meta.sections.map((s, i) => (
            <button
              key={s.slug}
              type="button"
              aria-pressed={s === section}
              // Prices of different goods can't share one range.
              onClick={() => apply({ section: i === 0 ? null : s.slug, category: null, min: null, max: null, currency: null })}
              className={tab(s === section)}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      <div role="group" aria-label={section.name} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pt-3 pb-0.5 md:mx-0 md:mt-6 md:flex-wrap md:overflow-visible md:p-0">
        <button type="button" aria-pressed={!get('category')} onClick={() => apply({ category: null })} className={chip(!get('category'))}>
          Hammasi
        </button>
        {section.categories.map((c) => (
          <button key={c.slug} type="button" aria-pressed={get('category') === c.slug} onClick={() => apply({ category: c.slug })} className={chip(get('category') === c.slug)}>
            <GoodsIcon slug={c.slug} className="-ml-1.5 size-7" />
            {c.name}
          </button>
        ))}
      </div>

      {active.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2 md:hidden">
          {active.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => apply(a.clear)}
              aria-label={`${a.label}: olib tashlash`}
              className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-grass-100 pr-2.5 pl-3.5 text-[15px] font-semibold text-grass-800"
            >
              {a.label} <CloseIcon width={18} height={18} strokeWidth={2.2} />
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-col gap-x-14 gap-y-5 md:mt-5 lg:mt-9 lg:flex-row lg:items-start">
        <aside aria-label="Saralash" className="max-md:hidden lg:w-[220px] lg:shrink-0">
          <Controls {...controls} />
        </aside>
        <section className={`min-w-0 flex-1 transition-opacity ${pending ? 'opacity-60' : ''}`}>{children}</section>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-[60] md:hidden" role="dialog" aria-modal="true" aria-label="Saralash">
          <button type="button" aria-label="Yopish" className="absolute inset-0 bg-ink/45" onClick={() => setSheet(false)} />
          <div className="sheet-in absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[20px] bg-cream px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-bold">Saralash</h2>
              <button type="button" aria-label="Yopish" onClick={() => setSheet(false)} className="-mr-3 grid size-12 place-items-center">
                <CloseIcon width={24} height={24} />
              </button>
            </div>
            <Controls {...controls} inSheet />
            <p className="mt-[18px] mb-2 font-bold">Tartib</p>
            <div className="flex rounded-xl bg-[#f1e6d4] p-1" role="radiogroup" aria-label="Tartib">
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  role="radio"
                  aria-checked={sort === s.value}
                  onClick={() => apply({ sort: s.value === 'new' ? null : s.value })}
                  className={`min-h-11 flex-1 rounded-[9px] text-[15px] ${sort === s.value ? 'bg-white font-semibold' : ''}`}
                >
                  {s.short}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setSheet(false)} className={`${btnGreen} mt-6 min-h-[58px]! w-full text-lg`}>
              {pending ? 'Yuklanmoqda…' : `${total} ta e'lonni ko'rish`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SortSelect({ value, apply, className }: { value: string; apply: Apply; className: string }) {
  return (
    <select aria-label="Tartib" value={value} onChange={(e) => apply({ sort: e.target.value === 'new' ? null : e.target.value })} className={`${field} ${className}`}>
      {SORTS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}

/** Search by words; Enter applies it. From tablets up it sits in the title row, on phones in the filter sheet. */
function SearchBox({ get, apply, className }: { get: (k: string) => string; apply: Apply; className: string }) {
  return (
    <form
      key={get('q')}
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        apply({ q: String(new FormData(e.currentTarget).get('q') ?? '').trim() || null });
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" width={18} height={18} />
      <input type="search" name="q" defaultValue={get('q')} aria-label="Qidirish" placeholder="Qidirish" enterKeyHint="search" className={`${field} h-12! px-3! pl-10!`} />
    </form>
  );
}

/** Region, district, price, sold (and search, in the sheet): a column on computers and in the sheet, one wrapping bar on tablets. */
function Controls({ meta, stats, get, apply, inSheet }: { meta: Meta; stats: Stats; get: (k: string) => string; apply: Apply; inSheet?: boolean }) {
  const region = meta.regions.find((r) => r.slug === get('region'));
  const regions = [{ slug: '', name: 'Butun vodiy', n: stats.forSale }, ...meta.regions.map((r) => ({ slug: r.slug, name: r.name, n: stats.byRegion[r.slug] ?? 0 }))];
  const column = inSheet ? 'flex flex-col' : 'flex flex-wrap items-end gap-x-8 gap-y-4 lg:flex-col lg:items-stretch lg:gap-7';
  const small = 'h-12! px-3!';

  return (
    <div className={column}>
      {inSheet && <SearchBox get={get} apply={apply} className="mt-2" />}

      <fieldset className={inSheet ? 'mt-4' : ''}>
        <legend className="pb-1.5 font-bold">Viloyat</legend>
        <div className={inSheet ? '' : 'flex flex-wrap gap-x-[22px] lg:block'}>
          {regions.map((r) => {
            const on = get('region') === r.slug;
            return (
              <button
                key={r.slug}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => apply({ region: r.slug || null, district: null })}
                className="flex min-h-12 w-full items-center gap-3 text-left text-[17px] max-lg:w-auto max-md:w-full lg:min-h-11"
              >
                <span className={`size-[22px] shrink-0 rounded-full ${on ? 'border-[7px] border-grass-700' : 'border-2 border-muted'}`} />
                <span className={`flex-1 ${on ? 'font-bold' : ''}`}>{r.name}</span>
                <span className="text-muted">{r.n}</span>
              </button>
            );
          })}
        </div>
        {region && (
          <select aria-label="Tuman yoki shahar" value={get('district')} onChange={(e) => apply({ district: e.target.value || null })} className={`${field} ${small} mt-2 lg:w-full ${inSheet ? '' : 'max-lg:w-[220px]!'}`}>
            <option value="">Hamma tumanlar</option>
            {region.districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        )}
      </fieldset>

      <PriceRange key={`${get('min')}-${get('max')}-${get('currency')}`} min={get('min')} max={get('max')} currency={get('currency')} apply={apply} inSheet={inSheet} />

      <label className={`flex min-h-11 cursor-pointer items-center gap-3 ${inSheet ? 'mt-3' : ''}`}>
        <input type="checkbox" className="size-5 accent-grass-700" checked={get('sold') === '1'} onChange={(e) => apply({ sold: e.target.checked ? '1' : null })} />
        Sotilganlari ham
      </label>
    </div>
  );
}

function PriceRange({ min, max, currency, apply, inSheet }: { min: string; max: string; currency: string; apply: Apply; inSheet?: boolean }) {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const cur = currency === 'USD' ? 'USD' : 'UZS';
  const commit = () => {
    const next = { min: lo.replace(/\D/g, '') || null, max: hi.replace(/\D/g, '') || null };
    if (next.min !== (min || null) || next.max !== (max || null)) apply(next);
  };
  const input = `${field} h-12! min-w-0 flex-1 px-3!`;

  return (
    <fieldset className={inSheet ? 'mt-[18px]' : ''}>
      <legend className="pb-2 font-bold">
        Narx,{' '}
        <button type="button" onClick={() => apply({ currency: cur === 'UZS' ? 'USD' : null })} className="font-bold text-grass-700 underline" aria-label="Valyutani almashtirish">
          {cur === 'UZS' ? "so'm" : '$'}
        </button>
      </legend>
      <div className={`flex gap-2 ${inSheet ? '' : 'max-lg:w-[260px]'}`}>
        <input inputMode="numeric" placeholder="dan" value={lo} onChange={(e) => setLo(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} className={input} aria-label="Narx, dan" />
        <input inputMode="numeric" placeholder="gacha" value={hi} onChange={(e) => setHi(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} className={input} aria-label="Narx, gacha" />
      </div>
    </fieldset>
  );
}
