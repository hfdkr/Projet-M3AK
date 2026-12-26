import { RequestPath } from "@/components/shared/RequestPath";
import { ButtonLink } from "@/components/ui/Button";
import { useI18n } from "@/i18n/i18n";

/** What a new citizen sees instead of an empty table. */
export function FirstRequest() {
  const { t } = useI18n();
  return (
    <section className="card grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-2">
      <div className="grid gap-3">
        <h2 className="text-h2">{t.dashboard.startTitle}</h2>
        <p className="text-muted">{t.dashboard.startText}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <ButtonLink to="/services">{t.dashboard.startAction}</ButtonLink>
          <ButtonLink to="/welcome" variant="quiet">{t.dashboard.startHow}</ButtonLink>
        </div>
      </div>
      <div className="rounded-card bg-sunken px-3 py-6"><RequestPath status="SUBMITTED" /></div>
    </section>
  );
}
