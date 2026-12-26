/**
 * Services opened in this tab. What someone looks up can say a lot about their health or their family,
 * so the list lives in sessionStorage: closing the tab, or signing out, deletes it.
 */
import { api } from "@/lib/api";

const KEY = "m3ak.recent";
const MAX_RECENT = 6;

export function readRecent(): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === "string") : [];
  } catch {
    return [];
  }
}

export function clearRecent() {
  try { sessionStorage.removeItem(KEY); } catch { /* storage blocked: nothing was kept */ }
}

/** Counts one anonymous view per service and tab, and remembers it for "recently viewed". */
export function recordVisit(slug: string) {
  const recent = readRecent();
  if (!recent.includes(slug)) void api.post(`/services/${slug}/views`).catch(() => undefined);
  try {
    sessionStorage.setItem(KEY, JSON.stringify([slug, ...recent.filter((item) => item !== slug)].slice(0, MAX_RECENT)));
  } catch { /* storage blocked */ }
}
