/** Green band at the top of the content pages, matching the home hero. */
export function PageHeader({ title }: { title: string }) {
  return (
    <section className="meadow">
      <div className="mx-auto max-w-4xl px-4 pt-10 pb-12 sm:pt-14 sm:pb-14">
        <h1 className="max-sm:text-center font-display text-4xl leading-tight font-bold text-white sm:text-5xl">{title}</h1>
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
