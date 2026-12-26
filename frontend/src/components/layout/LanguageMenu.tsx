import { Icon } from "@/components/ui/Icon";
import { Menu, menuItemClass } from "@/components/ui/Menu";
import { LANGUAGES, useI18n } from "@/i18n/i18n";
import { useSwitchLanguage } from "@/lib/navigation";
import type { Lang } from "@/types/api";

export const LANGS = Object.keys(LANGUAGES) as Lang[];

const SHORT: Record<Lang, string> = { ar: "ع", fr: "FR", en: "EN" };

export function LanguageMenu() {
  const { lang, t } = useI18n();
  const switchTo = useSwitchLanguage();
  return (
    <Menu label={`${t.common.language}: ${SHORT[lang]}, ${LANGUAGES[lang].label}`} trigger={<><Icon name="globe" /><span className="text-nav font-medium max-sm:hidden">{SHORT[lang]}</span></>}>
      {(close) =>
        LANGS.map((code) => (
          <button key={code} type="button" lang={code} aria-current={code === lang} className={menuItemClass} onClick={() => void switchTo(code).catch(() => undefined).then(close)}>
            {LANGUAGES[code].label}
            {code === lang && <Icon name="check" className="ms-auto size-4" />}
          </button>
        ))
      }
    </Menu>
  );
}
