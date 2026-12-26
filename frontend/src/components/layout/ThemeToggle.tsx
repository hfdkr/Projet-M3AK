import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";
import { savePreference } from "@/lib/preferences";

export function ThemeToggle() {
  const { t } = useI18n();
  const [isDark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    savePreference("m3ak.theme", next ? "dark" : "light");
    setDark(next);
  };
  return (
    <button type="button" onClick={toggle} aria-label={isDark ? t.common.themeLight : t.common.themeDark} className="grid size-11 place-items-center rounded-control hover:bg-sunken">
      <Icon name={isDark ? "sun" : "moon"} />
    </button>
  );
}
