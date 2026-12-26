import type { ReactNode } from "react";

/** Two squares turned 45 degrees: the eight-point star of zellige, and M3ak's signature shape. */
export const KHATAM_PATH = "M24 2l6.44 6.44H39.56v9.12L46 24l-6.44 6.44v9.12h-9.12L24 46l-6.44-6.44H8.44v-9.12L2 24l6.44-6.44V8.44h9.12z";

export function Khatam({ className = "size-9", filled = true, children }: { className?: string; filled?: boolean; children?: ReactNode }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 size-full">
        <path d={KHATAM_PATH} fill={filled ? "currentColor" : "var(--surface)"} stroke="currentColor" strokeWidth={filled ? 0 : 2} strokeLinejoin="round" />
      </svg>
      {children && <span className="relative grid place-items-center">{children}</span>}
    </span>
  );
}

export function Logo({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-ink">
      <Khatam className="size-8 text-brand">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-on-brand" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </Khatam>
      {name}
    </span>
  );
}
