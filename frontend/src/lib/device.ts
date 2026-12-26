type Connection = { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;

export const hasSlowConnection = () => Boolean(connection()?.saveData || connection()?.effectiveType?.includes("2g"));
export const wantsLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
