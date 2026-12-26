/**
 * The star-and-cross pattern, in units where a star is 44 wide. The page draws it flat (SVG) and
 * in relief (Three.js) from these same points, so both always match.
 */
export type Point = readonly [number, number];
export const PITCH = 44;
export const GRID = 4;

const R = 22; // to the tips
const N = 6.44; // half the width of an arm
const S = 15.56; // where two squares cross

/** Two squares turned 45 degrees. */
export const STAR: Point[] = [
  [0, -R], [N, -S], [S, -S], [S, -N], [R, 0], [S, N], [S, S], [N, S],
  [0, R], [-N, S], [-S, S], [-S, N], [-R, 0], [-S, -N], [-S, -S], [-N, -S],
];
/** What is left between four stars. */
export const CROSS: Point[] = [
  [0, -R], [N, -S], [N, -N], [S, -N], [R, 0], [S, N], [N, N], [N, S],
  [0, R], [-N, S], [-N, N], [-S, N], [-R, 0], [-S, -N], [-N, -N], [-N, -S],
];

export const toPath = (points: Point[], cx = 0, cy = 0) => `M${points.map(([x, y]) => `${(cx + x).toFixed(2)} ${(cy + y).toFixed(2)}`).join("L")}z`;

type Piece = { kind: "star" | "cross"; index: number; x: number; y: number };
const line = (count: number) => Array.from({ length: count }, (_, i) => i);

/** Every piece of the panel, centred on 0,0. Stars are numbered in reading order. */
export const PIECES: Piece[] = [
  ...line(GRID * GRID).map((index) => ({ kind: "star" as const, index, x: ((index % GRID) - (GRID - 1) / 2) * PITCH, y: (Math.floor(index / GRID) - (GRID - 1) / 2) * PITCH })),
  ...line((GRID - 1) ** 2).map((index) => ({ kind: "cross" as const, index, x: ((index % (GRID - 1)) - (GRID - 2) / 2) * PITCH, y: (Math.floor(index / (GRID - 1)) - (GRID - 2) / 2) * PITCH })),
];
/** Repeatable "random" number between 0 and 1: the same scatter on every visit. */
export const scatter = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
