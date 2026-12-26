import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** A disclosure: a button that shows a small panel. Closes on Escape, outside press or a choice. */
export function Menu({ label, trigger, children }: { label: string; trigger: ReactNode; children: (close: () => void) => ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (event: PointerEvent) => !ref.current?.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setOpen(!isOpen)}
        className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-control px-2 font-semibold hover:bg-sunken"
      >
        {trigger}
      </button>
      <div id={panelId} hidden={!isOpen} className="absolute end-0 top-full z-50 mt-2 min-w-52 rounded-card border border-line bg-surface p-1.5 shadow-float">
        {isOpen && children(() => setOpen(false))}
      </div>
    </div>
  );
}

export const menuItemClass = "flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-start font-medium hover:bg-sunken aria-[current=true]:text-brand";
