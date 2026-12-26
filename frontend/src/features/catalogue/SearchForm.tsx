import { useNavigate } from "react-router";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";
import { readForm } from "@/lib/forms";

export function SearchForm({ defaultValue, label }: { defaultValue?: string; label: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  return (
    <form
      role="search"
      onSubmit={(event) => {
        const { q } = readForm(event, "q");
        void navigate(q ? `/services?q=${encodeURIComponent(q)}` : "/services");
      }}
      className="grid gap-2"
    >
      <label htmlFor="service-search" className="font-semibold">{label}</label>
      <span className="flex items-center gap-2 rounded-card border border-line-strong bg-surface p-1.5 focus-within:border-brand">
        <Icon name="search" className="ms-2.5 size-5 text-muted" />
        <input key={defaultValue} id="service-search" name="q" type="search" maxLength={80} defaultValue={defaultValue} placeholder={t.landing.searchPlaceholder} className="min-h-11 w-0 min-w-0 flex-1 bg-transparent placeholder:text-muted" />
        <Button type="submit">{t.landing.search}</Button>
      </span>
    </form>
  );
}
