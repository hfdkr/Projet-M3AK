import { useId } from "react";
import { KHATAM_PATH } from "@/components/ui/Khatam";

/** Zellige background: stars joined by crosses, drawn as one repeated SVG tile. */
export function Lattice({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={className}>
      <defs>
        <pattern id={id} width="88" height="88" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d={KHATAM_PATH} transform="translate(20 20)" />
            <path d="M66 44h22M0 44h22M44 0v22M44 66v22" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
