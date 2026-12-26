import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";
import { useTitle } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";

export default function NotFoundPage() {
  const { t } = useI18n();
  useTitle(t.errors.notFoundTitle);
  return (
    <div className="shell py-16">
      <EmptyState
        isPage
        icon="search"
        title={t.errors.notFoundTitle}
        text={t.errors.notFoundText}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink to="/">{t.errors.goHome}</ButtonLink>
            <ButtonLink to="/services" variant="secondary">{t.nav.services}</ButtonLink>
          </div>
        }
      />
    </div>
  );
}
