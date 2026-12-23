/** A list with nothing in it: the lamb, what happened, and what to do next, in the middle of the page. */
export function Empty({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center md:py-16">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/lamb-empty.webp" alt="" width={520} height={558} loading="lazy" className="h-auto w-40 md:w-52" />
      <p className="mt-6 text-[22px] leading-tight font-semibold md:text-2xl">{title}</p>
      {text && <p className="mt-2 max-w-[36ch] text-muted">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
