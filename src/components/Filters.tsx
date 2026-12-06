"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import type { Meta } from "@/lib/types";
import { Collapsible } from "./Collapsible";
import { CloseIcon, FilterIcon, SearchIcon } from "./icons";

const SORTS = [
  { value: "new", label: "Avval yangilari" },
  { value: "cheap", label: "Avval arzonlari" },
  { value: "expensive", label: "Avval qimmatlari" },
];

const field =
  "h-11 w-full rounded-xl border border-wood-200 bg-white px-3 text-[15px] font-semibold text-wood-800 outline-none focus-visible:border-grass-600 focus-visible:ring-3 focus-visible:ring-grass-200";

/**
 * Catalog header: the title with the search line on its right; everything else (animal type,
 * place, price, order) sits in a panel behind the filter button.
 * Every change rewrites the URL, so a filtered list can be shared as a link.
 */
export function Filters({
  meta,
  title,
}: {
  meta: Meta;
  title: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const get = (k: string) => params.get(k) ?? "";
  const region = meta.regions.find((r) => r.slug === get("region"));
  const cat = meta.categories.find((c) => c.slug === get("category"));

  const apply = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    startTransition(() =>
      router.replace(`${pathname}?${next}`, { scroll: false }),
    );
  };

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const digits = (k: string) =>
      String(form.get(k) ?? "").replace(/\D/g, "") || null;
    apply({
      q: String(form.get("q") ?? "").trim() || null,
      min: digits("min"),
      max: digits("max"),
    });
    setOpen(false);
  };

  const activeCount = [
    "category",
    "region",
    "district",
    "min",
    "max",
    "currency",
    "sold",
    "sort",
  ].filter((k) => params.get(k)).length;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {title}
        {/* search line, always visible */}
        <form
          onSubmit={onSearch}
          className="flex gap-2 sm:w-full sm:max-w-lg"
          key={params.toString()}
        >
          <label className="relative flex-1">
            <span className="sr-only">Qidirish</span>
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-wood-400"
              width={18}
              height={18}
            />
            <input
              name="q"
              defaultValue={get("q")}
              placeholder="Zoti, tuman yoki tavsif bo'yicha"
              className={`${field} pl-10`}
              enterKeyHint="search"
            />
          </label>
          <button
            type="submit"
            className="press h-11 rounded-xl bg-grass-600 px-4 font-bold text-white hover:bg-grass-700"
          >
            <span className="sr-only sm:not-sr-only">Topish</span>
            <SearchIcon
              width={18}
              height={18}
              className="sm:hidden"
              aria-hidden
            />
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className={`press relative flex h-11 items-center gap-1.5 rounded-xl border px-3 font-bold ${
              open
                ? "border-grass-600 bg-grass-50 text-grass-800"
                : "border-wood-200 bg-white text-wood-700 hover:bg-wood-50"
            }`}
            aria-expanded={open}
            aria-controls="filters-panel"
          >
            <FilterIcon width={18} height={18} />
            <span className="sr-only md:not-sr-only">Saralash</span>
            {activeCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-sun-400 text-xs text-wood-900">
                {activeCount}
              </span>
            )}
          </button>

          {/* price inputs live in the panel but belong to this form */}
          <input type="hidden" name="min" value={get("min")} />
          <input type="hidden" name="max" value={get("max")} />
        </form>
      </div>

      <div
        id="filters-panel"
        className={`${open ? "block" : "hidden"} space-y-4 rounded-2xl border border-wood-100 bg-white p-4 shadow-card`}
      >
        <Collapsible
          defaultOpen
          title={<span className="font-display text-lg font-semibold text-wood-800">Hayvon turi</span>}
          value={cat && `${cat.emoji} ${cat.name}`}
        >
          <div className="mt-3">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Hayvon turi"
            >
              <Chip
                active={!get("category")}
                onClick={() => apply({ category: null })}
              >
                Hammasi
              </Chip>
              {meta.categories.map((c) => (
                <Chip
                  key={c.slug}
                  active={get("category") === c.slug}
                  onClick={() => apply({ category: c.slug })}
                >
                  <span aria-hidden>{c.emoji}</span> {c.name}
                </Chip>
              ))}
            </div>
          </div>
        </Collapsible>

        <Collapsible
          defaultOpen={Boolean(region)}
          title={<span className="font-display text-lg font-semibold text-wood-800">Joylashuv</span>}
          value={region && [region.name, get("district")].filter(Boolean).join(", ")}
          className="border-t border-wood-100 pt-4"
        >
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-bold text-wood-600">
                Viloyat
              </span>
              <select
                className={field}
                value={get("region")}
                onChange={(e) =>
                  apply({ region: e.target.value, district: null })
                }
              >
                <option value="">Butun vodiy</option>
                {meta.regions.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-bold text-wood-600">
                Tuman / shahar
              </span>
              <select
                className={`${field} disabled:opacity-50`}
                value={get("district")}
                disabled={!region}
                onChange={(e) => apply({ district: e.target.value })}
              >
                <option value="">{region ? "Hammasi" : "Avval viloyat"}</option>
                {region?.districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Collapsible>

        <Collapsible
          defaultOpen={Boolean(get("min") || get("max"))}
          title={<span className="font-display text-lg font-semibold text-wood-800">Narx</span>}
          value={(get("min") || get("max")) && "✓"}
          className="border-t border-wood-100 pt-4"
        >
          <div className="mt-3 sm:max-w-md">
            <PriceRange
              key={`${get("min")}-${get("max")}-${get("currency")}`}
              min={get("min")}
              max={get("max")}
              currency={get("currency")}
              onApply={apply}
            />
          </div>
        </Collapsible>

        <Collapsible
          title={<span className="font-display text-lg font-semibold text-wood-800">Tartib</span>}
          value={SORTS.find((x) => x.value === (get("sort") || "new"))?.label}
          className="border-t border-wood-100 pt-4"
        >
          <div className="mt-3 sm:max-w-xs">
            <label className="block">
              <span className="sr-only">Tartib</span>
              <select
                className={field}
                value={get("sort") || "new"}
                onChange={(e) =>
                  apply({
                    sort: e.target.value === "new" ? null : e.target.value,
                  })
                }
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Collapsible>

        <div className="border-t border-wood-100 pt-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-2 lg:col-span-4">
            <label className="flex cursor-pointer items-center gap-2 text-[15px] font-semibold text-wood-700">
              <input
                type="checkbox"
                className="size-4 accent-grass-600"
                checked={get("sold") === "1"}
                onChange={(e) => apply({ sold: e.target.checked ? "1" : null })}
              />
              Sotilganlarini ham ko&apos;rsatish
            </label>
            {(activeCount > 0 || get("q")) && (
              <button
                type="button"
                onClick={() =>
                  startTransition(() =>
                    router.replace(pathname, { scroll: false }),
                  )
                }
                className="flex items-center gap-1 text-[15px] font-bold text-red-700 hover:text-red-800"
              >
                <CloseIcon width={16} height={16} /> Tozalash
              </button>
            )}
          </div>
        </div>
      </div>
      {pending && (
        <p className="text-sm font-semibold text-wood-400">Yuklanmoqda…</p>
      )}
    </div>
  );
}

function PriceRange({
  min,
  max,
  currency,
  onApply,
}: {
  min: string;
  max: string;
  currency: string;
  onApply: (c: Record<string, string | null>) => void;
}) {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const [cur, setCur] = useState(currency || "UZS");
  const commit = () =>
    onApply({
      min: lo.replace(/\D/g, "") || null,
      max: hi.replace(/\D/g, "") || null,
      currency: cur === "USD" ? "USD" : null,
    });

  return (
    <fieldset className="block">
      <legend className="mb-1 block text-sm font-bold text-wood-600">
        Narx
      </legend>
      <div className="flex gap-1.5">
        <input
          inputMode="numeric"
          placeholder="dan"
          value={lo}
          onChange={(e) => setLo(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className={`${field} w-auto min-w-0 flex-1`}
          aria-label="Eng kam narx"
        />
        <input
          inputMode="numeric"
          placeholder="gacha"
          value={hi}
          onChange={(e) => setHi(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className={`${field} w-auto min-w-0 flex-1`}
          aria-label="Eng ko'p narx"
        />
        <select
          value={cur}
          onChange={(e) => {
            setCur(e.target.value);
            onApply({ currency: e.target.value === "USD" ? "USD" : null });
          }}
          className={`${field} w-20! shrink-0 px-2`}
          aria-label="Valyuta"
        >
          <option value="UZS">so&apos;m</option>
          <option value="USD">$</option>
        </select>
      </div>
    </fieldset>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`press shrink-0 rounded-full px-4 py-2 text-[15px] font-bold whitespace-nowrap transition-colors ${
        active
          ? "bg-grass-600 text-white shadow-sm"
          : "border border-wood-200 bg-white text-wood-700 hover:bg-wood-50"
      }`}
    >
      {children}
    </button>
  );
}
