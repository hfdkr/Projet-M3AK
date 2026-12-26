import { useEffect } from "react";
import { useLocation } from "react-router";
import { useI18n } from "@/i18n/i18n";
import { langInPath, withLang, withoutLang } from "@/lib/navigation";
import { LANGS } from "./LanguageMenu";

/** Keeps the texts in the language of the address, and tells search engines about the other two. */
export function LanguageSync() {
  const { lang, setLang } = useI18n();
  const { pathname } = useLocation();
  const wanted = langInPath(pathname);
  useEffect(() => {
    if (wanted && wanted !== lang) void setLang(wanted).catch(() => undefined);
  }, [wanted, lang, setLang]);

  const address = (code: (typeof LANGS)[number]) => location.origin + withLang(code, withoutLang(pathname));
  return (
    <>
      <link rel="canonical" href={address(wanted ?? lang)} />
      {LANGS.map((code) => <link key={code} rel="alternate" hrefLang={code} href={address(code)} />)}
    </>
  );
}
