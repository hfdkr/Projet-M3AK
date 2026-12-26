import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";
import { savePreference } from "@/lib/preferences";
import { useIsDark } from "@/lib/useIsDark";

export function ThemeToggle() {
  const { t } = useI18n();
  const isDark = useIsDark();
  const toggle = () => {
    document.documentElement.classList.toggle("dark", !isDark);
    savePreference("m3ak.theme", isDark ? "light" : "dark");
  };
  return (
    <button type="button" onClick={toggle} aria-label={isDark ? t.common.themeLight : t.common.themeDark} className="grid size-11 place-items-center rounded-control hover:bg-sunken">
      <Icon name={isDark ? "sun" : "moon"} />
    </button>
  );
}
