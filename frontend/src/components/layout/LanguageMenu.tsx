import { Icon } from "@/components/ui/Icon";
import { Menu, menuItemClass } from "@/components/ui/Menu";
import { LANGUAGES, useI18n } from "@/i18n/i18n";
import type { Lang } from "@/types/api";

export const LANGS = Object.keys(LANGUAGES) as Lang[];

export function LanguageMenu() {
  const { lang, setLang, t } = useI18n();
  return (
    <Menu label={`${t.common.language}: ${LANGUAGES[lang].label}`} trigger={<><Icon name="globe" /><span className="max-lg:hidden">{LANGUAGES[lang].label}</span></>}>
      {(close) =>
        LANGS.map((code) => (
          <button key={code} type="button" lang={code} aria-current={code === lang} className={menuItemClass} onClick={() => void setLang(code).then(close)}>
            {LANGUAGES[code].label}
            {code === lang && <Icon name="check" className="ms-auto size-4" />}
          </button>
        ))
      }
    </Menu>
  );
}
