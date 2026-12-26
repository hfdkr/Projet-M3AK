import { Icon, type IconName } from "@/components/ui/Icon";
import { useI18n } from "@/i18n/i18n";
import type { Provenance, TrustLevel } from "@/types/api";

const LOOK: Record<TrustLevel, { className: string; icon: IconName }> = {
  VERIFIED: { className: "text-success", icon: "check" },
  GENERAL: { className: "text-lagoon", icon: "info" },
  PENDING: { className: "text-warning", icon: "clock" },
};

export function TrustBadge({ trust }: { trust: TrustLevel }) {
  const { t } = useI18n();
  const { className, icon } = LOOK[trust];
  return <span className={`inline-flex items-center gap-1.5 text-small font-semibold ${className}`}><Icon name={icon} className="size-4" />{t.trust.label[trust]}</span>;
}

/** Where the text comes from, how far it was checked, and when. On every service and article. */
export function ProvenanceBox({ trust, sources, verifiedAt }: Provenance) {
  const { t, formatDate } = useI18n();
  return (
    <section className="grid gap-2 border-s-4 border-line ps-5">
      <h2 className="font-sans text-h4">{t.trust.title}</h2>
      <TrustBadge trust={trust} />
      <p className="max-w-prose text-small text-muted">{t.trust.explain[trust]}{verifiedAt && trust === "VERIFIED" && ` ${t.trust.checkedOn(formatDate(verifiedAt))}`}</p>
      {sources.length > 0 && (
        <ul className="grid">
          {sources.map(({ title, url }) => (
            <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-11 items-center gap-1.5 text-small"><bdi>{title}</bdi><Icon name="external" className="size-3.5" /><span className="sr-only">({t.common.opensNewTab})</span></a></li>
          ))}
        </ul>
      )}
    </section>
  );
}
