import type { FormEvent } from "react";

/** Reads a submitted form as trimmed text values. */
export function readForm<K extends string>(event: FormEvent<HTMLFormElement>, ...names: K[]): Record<K, string> {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  return Object.fromEntries(names.map((name) => [name, String(data.get(name) ?? "").trim()])) as Record<K, string>;
}
