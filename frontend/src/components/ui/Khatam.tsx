import type { ReactNode } from "react";

/** Two squares turned 45 degrees: the eight-point star of zellige, and M3ak's signature shape. */
export const KHATAM_PATH = "M24 2l6.44 6.44H39.56v9.12L46 24l-6.44 6.44v9.12h-9.12L24 46l-6.44-6.44H8.44v-9.12L2 24l6.44-6.44V8.44h9.12z";

export function Khatam({ className = "size-9", filled = true, children }: { className?: string; filled?: boolean; children?: ReactNode }) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 size-full">
        <path d={KHATAM_PATH} fill={filled ? "currentColor" : "var(--surface)"} stroke="currentColor" strokeWidth={filled ? 0 : 2} />
      </svg>
      {children && <span className="relative grid place-items-center">{children}</span>}
    </span>
  );
}

/** Four stars, one of them being laid: many offices, one place. */
export function Logo({ name, isOnDark = false, isCompact = false }: { name: string; isOnDark?: boolean; isCompact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-display text-[1.625rem] leading-none font-bold ${isOnDark ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 92 92" aria-hidden="true" className="size-8">
        <path d={KHATAM_PATH} fill={isOnDark ? "#fff" : "var(--brand)"} />
        <path d={KHATAM_PATH} transform="translate(44 0)" fill="var(--honey)" />
        <path d={KHATAM_PATH} transform="translate(0 44)" fill="var(--turquoise)" />
        <path d={KHATAM_PATH} transform="translate(44 44)" fill={isOnDark ? "#fff" : "var(--brand)"} />
      </svg>
      {/* The narrowest phones keep the sign only when the header also holds the account. */}
      <span className={isCompact ? "max-[22.5rem]:hidden" : ""}>{name}</span>
    </span>
  );
}
