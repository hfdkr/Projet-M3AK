import { useId } from "react";
import { CROSS, PITCH, STAR, toPath } from "@/lib/zellige";

/** The star-and-cross pattern as a quiet line drawing, repeated from one SVG tile. */
export function Lattice({ className = "" }: { className?: string }) {
  const id = useId();
  const half = PITCH / 2;
  return (
    <svg aria-hidden="true" className={className}>
      <defs>
        <pattern id={id} width={PITCH} height={PITCH} patternUnits="userSpaceOnUse" patternTransform="scale(2)">
          <g fill="none" stroke="currentColor" strokeWidth="0.7">
            <path d={toPath(STAR, half, half)} />
            {[[0, 0], [PITCH, 0], [0, PITCH], [PITCH, PITCH]].map(([x, y]) => <path key={`${x}-${y}`} d={toPath(CROSS, x, y)} />)}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
