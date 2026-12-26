import { Input, Textarea } from "@/components/ui/Field";
import { LANGUAGES } from "@/i18n/i18n";
import type { Lang, Localized, LocalizedList } from "@/types/api";

const LANGS = Object.keys(LANGUAGES) as Lang[];
const toLines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

/** Reads `name.en`, `name.fr`, `name.ar` back from a form. */
export const readLocalized = (data: FormData, name: string) =>
  Object.fromEntries(LANGS.map((lang) => [lang, String(data.get(`${name}.${lang}`)).trim()])) as Localized;
export const readLocalizedList = (data: FormData, name: string) =>
  Object.fromEntries(LANGS.map((lang) => [lang, toLines(String(data.get(`${name}.${lang}`)))])) as LocalizedList;

/** All three languages or none: a text missing in one language would leave a gap on the page. */
export const readOptionalLocalized = (data: FormData, name: string) => {
  const text = readLocalized(data, name);
  return Object.values(text).some(Boolean) ? text : null;
};

type Props = { name: string; label: string; error?: string; isOptional?: boolean } & ({ value?: Localized; isList?: false } | { value?: LocalizedList; isList: true });

/** One control per language, each written in its own direction. */
export function LocalizedFields({ name, label, error, value, isList, isOptional = false }: Props) {
  return (
    <fieldset className="grid gap-4 md:grid-cols-3">
      <legend className="sr-only">{label}</legend>
      {LANGS.map((lang) => {
        const shared = { label: `${label} (${LANGUAGES[lang].label})`, name: `${name}.${lang}`, lang, dir: lang === "ar" ? "rtl" : "ltr", error };
        return isList
          ? <Textarea key={lang} {...shared} rows={5} defaultValue={value?.[lang].join("\n")} />
          : <Input key={lang} {...shared} required={!isOptional} optional={isOptional} defaultValue={value?.[lang] as string | undefined} />;
      })}
    </fieldset>
  );
}
