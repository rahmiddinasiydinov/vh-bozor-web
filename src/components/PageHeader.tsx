import { h1 } from './ui';

/** Title of the content pages. */
export function PageHeader({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-4xl px-4 pt-8 pb-2 md:px-6 md:pt-14">
      <h1 className={h1}>{title}</h1>
    </section>
  );
}

/** Number of a step. */
export function StepBadge({ n }: { n: number | string }) {
  return <span className="grid size-11 shrink-0 place-items-center rounded-full bg-wood-800 text-xl font-bold text-white">{n}</span>;
}
