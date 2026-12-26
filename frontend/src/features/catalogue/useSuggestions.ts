import { useQuery } from "@tanstack/react-query";
import { useDeferredValue, useMemo } from "react";
import { normalizeSearch, searchWords } from "@/lib/search";
import type { ServiceSummary } from "@/types/api";
import { allServicesQuery } from "./queries";

const MAX_SUGGESTIONS = 6;
const MIN_LETTERS = 2;

/** Looks through the catalogue already in memory, in the three languages: no request per letter. */
export function useSuggestions(text: string, isActive: boolean): ServiceSummary[] {
  const { data } = useQuery({ ...allServicesQuery(), enabled: isActive });
  const typed = useDeferredValue(text);
  const index = useMemo(
    () => (data?.items ?? []).map((service) => ({ service, name: normalizeSearch(Object.values(service.name).join(" ")), all: normalizeSearch([...Object.values(service.name), ...Object.values(service.summary)].join(" ")) })),
    [data],
  );
  return useMemo(() => {
    if (typed.trim().length < MIN_LETTERS) return [];
    const words = searchWords(typed);
    return index
      .filter(({ all }) => words.every((word) => all.includes(word)))
      .map((entry) => ({ ...entry, inName: words.every((word) => entry.name.includes(word)) }))
      .toSorted((a, b) => Number(b.inName) - Number(a.inName))
      .slice(0, MAX_SUGGESTIONS)
      .map(({ service }) => service);
  }, [index, typed]);
}
