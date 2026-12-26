import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { TopicTile } from "@/components/shared/TopicTile";
import { useUser } from "@/features/auth/session";
import { allServicesQuery } from "@/features/catalogue/queries";
import { readRecent } from "@/features/catalogue/recentServices";
import { savedQuery } from "@/features/saved/queries";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import type { ServiceSummary } from "@/types/api";

const SHOWN = 4;

function ShortList({ title, services, moreLink }: { title: string; services: ServiceSummary[]; moreLink?: string }) {
  const { t, pick } = useI18n();
  if (services.length === 0) return null;
  return (
    <section className="grid content-start gap-2">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2>{title}</h2>
        {moreLink && <Link to={moreLink} viewTransition className="text-link inline-flex min-h-11 items-center">{t.common.seeAll}</Link>}
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {services.slice(0, SHOWN).map(({ id, slug, name, category }) => (
          <li key={id}><Link to={`/services/${slug}`} viewTransition className="group flex min-h-16 items-center gap-4 py-2"><TopicTile slug={category.slug} icon={category.icon} /><span className="font-semibold group-hover:text-brand group-hover:underline">{pick(name)}</span></Link></li>
        ))}
      </ul>
    </section>
  );
}

/** What this person kept, and what they opened a moment ago. Nothing is shown until there is something. */
export function ShortLists() {
  const { t } = useI18n();
  const { data: saved } = useQuery(savedQuery(useUser().id));
  const { data: all } = useQuery(allServicesQuery());
  const [recentSlugs] = useState(readRecent);
  const recent = recentSlugs.flatMap((slug) => all?.items.find((service) => service.slug === slug) ?? []);
  if (!saved?.length && recent.length === 0) return null;
  return (
    <div className="grid items-start gap-x-12 gap-y-8 md:grid-cols-2">
      <ShortList title={t.dashboard.savedTitle} services={saved ?? []} moreLink="/saved" />
      <ShortList title={t.dashboard.recentTitle} services={recent} />
    </div>
  );
}
