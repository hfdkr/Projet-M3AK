import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { TopicTile } from "@/components/shared/TopicTile";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Skeleton, repeat } from "@/components/ui/Skeleton";
import { allServicesQuery } from "@/features/catalogue/queries";
import { articlesQuery } from "@/features/guides/queries";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import type { ArticleSummary, ServiceSummary } from "@/types/api";

/** The services of one moment, joined in the order people need them. */
function Chain({ guide, services }: { guide: ArticleSummary; services: Map<string, ServiceSummary> }) {
  const { pick, t } = useI18n();
  const items = guide.serviceSlugs.flatMap((slug) => services.get(slug) ?? []);
  return (
    <div className="grid gap-6">
      <p className="text-lead text-muted">{pick(guide.summary)}</p>
      <ol key={guide.slug} className="grid">
        {items.map(({ id, slug, name, category }, index) => (
          <li key={id} className="chain relative pb-3 last:pb-0" style={{ "--delay": `${index * 0.06}s` } as React.CSSProperties}>
            {index < items.length - 1 && <span aria-hidden="true" className="absolute start-6 top-6 h-full w-0.5 -translate-x-1/2 bg-line rtl:translate-x-1/2" />}
            <Link to={`/services/${slug}`} viewTransition className="group relative flex min-h-13 items-center gap-4">
              <TopicTile slug={category.slug} icon={category.icon} />
              <span className="grid min-w-0"><span className="font-semibold group-hover:text-brand group-hover:underline">{pick(name)}</span><span className="text-small text-muted">{pick(category.name)}</span></span>
            </Link>
          </li>
        ))}
      </ol>
      <ButtonLink to={`/guides/${guide.slug}`} variant="secondary" className="justify-self-start">{t.landing.readGuide}</ButtonLink>
    </div>
  );
}

export function LifeMoments() {
  const { t, pick } = useI18n();
  const { data: articles, isError } = useQuery(articlesQuery());
  const { data: all } = useQuery(allServicesQuery());
  const [chosen, setChosen] = useState<string | null>(null);
  const guides = articles?.filter(({ kind }) => kind === "GUIDE");
  if (isError || guides?.length === 0) return null;
  const selected = guides?.find(({ slug }) => slug === chosen) ?? guides?.[0];
  const services = new Map(all?.items.map((service) => [service.slug, service]));
  return (
    <section className="shell grid gap-8">
      <div className="grid gap-3"><h2 className="text-section">{t.landing.momentsTitle}</h2><p className="max-w-2xl text-lead text-muted">{t.landing.momentsLead}</p></div>
      {/* Phones: each moment opens in place. */}
      <div className="border-t-2 border-ink md:hidden">
        {guides?.map((guide) => (
          <details key={guide.slug} name="moment" className="group border-b border-line">
            <summary className="flex min-h-16 list-none items-center justify-between gap-4 text-h3 font-semibold [&::-webkit-details-marker]:hidden">{pick(guide.title)}<Icon name="chevron" className="size-5 rotate-90 text-brand transition-transform group-open:-rotate-90" /></summary>
            <div className="pb-6"><Chain guide={guide} services={services} /></div>
          </details>
        ))}
      </div>
      <div className="hidden items-start gap-x-16 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <ul className="border-t-2 border-ink">
          {guides
            ? guides.map(({ slug, title }) => (
                <li key={slug} className="border-b border-line">
                  <button type="button" aria-pressed={slug === selected?.slug} onClick={() => setChosen(slug)} className="group flex min-h-16 w-full items-center justify-between gap-4 text-start text-h3 font-semibold text-muted transition-colors hover:text-ink aria-pressed:text-brand">{pick(title)}<Icon name="chevron" className="flip-rtl size-6 opacity-0 transition-opacity group-hover:opacity-60 group-aria-pressed:opacity-100" /></button>
                </li>
              ))
            : repeat(7, (index) => <li key={index} className="flex min-h-16 items-center border-b border-line"><Skeleton className="h-7 w-56" /></li>)}
        </ul>
        <div aria-live="polite" className="card min-h-112 p-6 lg:p-8">{selected && <Chain guide={selected} services={services} />}</div>
      </div>
    </section>
  );
}
