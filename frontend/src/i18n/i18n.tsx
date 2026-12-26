import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { readPreference } from "@/lib/preferences";
import type { Lang, Localized } from "@/types/api";
import { en, type Dictionary } from "./en";

export const LANGUAGES: Record<Lang, { label: string; locale: string }> = {
  ar: { label: "العربية", locale: "ar-MA" },
  fr: { label: "Français", locale: "fr-MA" },
  en: { label: "English", locale: "en-GB" },
};

export const isLang = (value: unknown): value is Lang => typeof value === "string" && Object.hasOwn(LANGUAGES, value);

/** The language chosen before, or the one of the browser. */
export function preferredLang(): Lang {
  const saved = readPreference("m3ak.language");
  return isLang(saved) ? saved : (browserLang() ?? "en");
}

/** The language of the browser, when we speak it. */
const browserLang = () => navigator.languages.map((code) => code.slice(0, 2)).find(isLang);

/** English ships with the app; the others load on demand. */
export async function loadDictionary(lang: Lang): Promise<Dictionary> {
  if (lang === "fr") return (await import("./fr")).fr;
  if (lang === "ar") return (await import("./ar")).ar;
  return en;
}

type I18n = { lang: Lang; t: Dictionary; setLang: (lang: Lang) => Promise<void> };
const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ lang, dictionary, children }: { lang: Lang; dictionary: Dictionary; children: ReactNode }) {
  const [current, setCurrent] = useState({ lang, t: dictionary });

  useEffect(() => {
    document.documentElement.lang = current.lang;
    document.documentElement.dir = current.lang === "ar" ? "rtl" : "ltr";
  }, [current.lang]);

  /** Follows the address. To change language, change the address: see useSwitchLanguage. */
  const setLang = useCallback(async (next: Lang) => setCurrent({ lang: next, t: await loadDictionary(next) }), []);

  return <I18nContext value={{ ...current, setLang }}>{children}</I18nContext>;
}

export function useI18n() {
  const context = use(I18nContext);
  if (!context) throw new Error("useI18n needs I18nProvider");
  const { lang } = context;
  const { locale } = LANGUAGES[lang];
  return {
    ...context,
    /** Text that comes from the database in three languages. */
    pick: (text: Localized) => text[lang],
    // Western digits in every language, as on Moroccan administrative documents.
    formatDate: (iso: string) => new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { dateStyle: "medium" }).format(new Date(iso)),
    formatNumber: (value: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(`${locale}-u-nu-latn`, options).format(value),
    formatDateTime: (iso: string) =>
      new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)),
  };
}
