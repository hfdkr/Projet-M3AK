import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";

export default function HelpPage() {
  const { t } = useI18n();
  return (
    <div className="shell page">
      <PageHeader title={t.help.title} lead={t.help.lead} />
      <div className="max-w-3xl divide-y divide-line border-y border-line">
        {t.help.faq.map(({ q, a }) => (
          <details key={q} className="group">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 text-lead font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
              {q}<Icon name="chevron" className="size-5 rotate-90 transition-transform group-open:-rotate-90" />
            </summary>
            <p className="max-w-2xl pb-5 text-muted">{a}</p>
          </details>
        ))}
      </div>
      <section className="card flex max-w-3xl flex-wrap items-center justify-between gap-4 p-6">
        <div><h2>{t.help.stillTitle}</h2><p className="text-muted">{t.help.stillText}</p></div>
        <div className="flex flex-wrap gap-3"><ButtonLink to="/assistant" variant="secondary">{t.nav.assistant}</ButtonLink><ButtonLink to="/contact" variant="secondary">{t.nav.contact}</ButtonLink></div>
      </section>
    </div>
  );
}
