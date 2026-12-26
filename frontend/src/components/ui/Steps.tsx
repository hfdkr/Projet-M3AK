import { Khatam } from "./Khatam";

/** Steps in order, joined by a line: the only place where numbers are used as markers. */
export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="grid">
      {items.map((item, index) => (
        <li key={item} className="relative flex items-start gap-4 pb-6 last:pb-0">
          {index < items.length - 1 && <span aria-hidden="true" className="absolute start-[1.3125rem] top-8 bottom-0 w-0.5 bg-line" />}
          <Khatam className="z-10 size-11 text-brand"><span className="font-semibold text-on-brand">{index + 1}</span></Khatam>
          <span className="max-w-prose pt-2">{item}</span>
        </li>
      ))}
    </ol>
  );
}
