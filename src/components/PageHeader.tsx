/** Green band at the top of the content pages, matching the home hero. */
export function PageHeader({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <section className="meadow">
      <div className="mx-auto max-w-4xl px-4 pt-12 pb-14 sm:pt-16 sm:pb-16">
        {kicker && (
          <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white ring-1 ring-white/25">
            {kicker}
          </p>
        )}
        <h1 className="mt-4 font-display text-4xl leading-tight font-bold text-white sm:text-5xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90">{lead}</p>}
      </div>
    </section>
  );
}

/** Numbered wooden badge used for steps. */
export function StepBadge({ n }: { n: number | string }) {
  return (
    <span className="wood grid size-11 shrink-0 place-items-center rounded-xl font-display text-xl font-bold text-sun-300 shadow-sign">
      {n}
    </span>
  );
}
