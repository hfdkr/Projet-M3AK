import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { TopicIcon } from "@/components/ui/Icon";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import type { CategoryRef, ServiceSummary } from "@/types/api";
import { serviceQuery } from "./queries";

const TOPIC = "grid gap-x-12 gap-y-3 border-t border-line-strong py-7 lg:grid-cols-[16rem_minmax(0,1fr)]";
const ROW = "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4";

const hasSlowConnection = () => {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  return Boolean(connection?.saveData || connection?.effectiveType?.includes("2g"));
};

function groupByTopic(services: ServiceSummary[]) {
  const topics = new Map<string, { category: CategoryRef; services: ServiceSummary[] }>();
  for (const service of services) {
    const { category } = service;
    const topic = topics.get(category.slug) ?? { category, services: [] };
    topics.set(category.slug, { ...topic, services: [...topic.services, service] });
  }
  return [...topics.values()];
}

function ServiceRow({ service }: { service: ServiceSummary }) {
  const { pick, t } = useI18n();
  const client = useQueryClient();
  const prefetch = () => {
    if (!hasSlowConnection()) void client.prefetchQuery(serviceQuery(service.slug));
  };
  return (
    <li>
      <Link to={`/services/${service.slug}`} viewTransition onPointerEnter={prefetch} onFocus={prefetch} className={`${ROW} group`}>
        <span className="grid min-w-52 flex-1 gap-0.5">
          <span className="text-h4 font-bold group-hover:text-brand group-hover:underline group-hover:underline-offset-4">{pick(service.name)}</span>
          <span className="text-muted">{pick(service.summary)}</span>
        </span>
        {/* Said only where it differs: most services take a request here. */}
        {!service.isRequestable && <span className="text-small font-semibold text-majorelle">{t.services.officialSite}</span>}
      </Link>
    </li>
  );
}

/** Topics on one side, their services on the other: a directory to read down. */
export const ServiceList = ({ services }: { services: ServiceSummary[] }) => {
  const { pick } = useI18n();
  return (
    <div>
      {groupByTopic(services).map(({ category, services: items }) => (
        <section key={category.slug} className={TOPIC}>
          <h2 className="flex items-start gap-3 text-h3 lg:sticky lg:top-24 lg:self-start lg:pt-3.5"><TopicIcon name={category.icon} className="mt-1 size-6 text-brand" />{pick(category.name)}</h2>
          <ul className="divide-y divide-line">{items.map((service) => <ServiceRow key={service.id} service={service} />)}</ul>
        </section>
      ))}
    </div>
  );
};

export const ServiceListSkeleton = () => (
  <LoadingRegion className="pt-9">
    {repeat(2, (topic) => (
      <div key={topic} className={TOPIC}>
        <span className="flex gap-3 lg:pt-3.5"><Skeleton className="size-7" /><Skeleton className="h-7 w-40" /></span>
        <div className="divide-y divide-line">
          {repeat(4, (index) => <div key={index} className={ROW}><span className="grid gap-2"><Skeleton className="h-6 w-52" /><Skeleton className="h-5 w-72 max-w-full" /></span></div>)}
        </div>
      </div>
    ))}
  </LoadingRegion>
);
