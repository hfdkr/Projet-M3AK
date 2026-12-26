import { useQueryClient } from "@tanstack/react-query";
import { TopicTile } from "@/components/shared/TopicTile";
import { TrustBadge } from "@/components/shared/TrustBadge";
import { Icon } from "@/components/ui/Icon";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { hasSlowConnection } from "@/lib/device";
import { Link } from "@/lib/navigation";
import type { CategoryRef, ServiceSummary } from "@/types/api";
import { serviceQuery } from "./queries";

const TOPIC = "grid gap-x-12 gap-y-2 border-t-2 border-ink py-7 lg:grid-cols-[17rem_minmax(0,1fr)]";
const ROW = "flex items-start justify-between gap-5 py-4";

function groupByTopic(services: ServiceSummary[]) {
  const topics = new Map<string, { category: CategoryRef; services: ServiceSummary[] }>();
  for (const service of services) {
    const { category } = service;
    const topic = topics.get(category.slug) ?? { category, services: [] };
    topics.set(category.slug, { ...topic, services: [...topic.services, service] });
  }
  return [...topics.values()];
}

export function ServiceRow({ service, isHeading = true }: { service: ServiceSummary; isHeading?: boolean }) {
  const { pick, t } = useI18n();
  const client = useQueryClient();
  const prefetch = () => {
    if (!hasSlowConnection()) void client.prefetchQuery(serviceQuery(service.slug));
  };
  const Name = isHeading ? "h3" : "span";
  return (
    <li>
      <Link to={`/services/${service.slug}`} viewTransition onPointerEnter={prefetch} onFocus={prefetch} className={`${ROW} group`}>
        <span className="grid min-w-0 gap-1">
          <Name className="text-h4 font-semibold group-hover:text-brand group-hover:underline group-hover:underline-offset-4">{pick(service.name)}</Name>
          <span className="text-muted">{pick(service.summary)}</span>
          <span className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1">
            <TrustBadge trust={service.trust} />
            {service.isRequestable && <span className="text-small font-medium text-muted">{t.services.online}</span>}
          </span>
        </span>
        <Icon name="chevron" className="flip-rtl mt-1 size-5 text-line-strong transition-transform group-hover:translate-x-1 group-hover:text-brand rtl:group-hover:-translate-x-1" />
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
          <div className="lg:sticky lg:top-24 lg:self-start lg:pt-3">
            <h2 className="flex items-center gap-4"><TopicTile slug={category.slug} icon={category.icon} /><span className="min-w-0">{pick(category.name)}</span></h2>
            <p className="mt-2 max-w-prose text-small text-muted">{pick(category.description)}</p>
          </div>
          <ul className="divide-y divide-line">{items.map((service) => <ServiceRow key={service.id} service={service} />)}</ul>
        </section>
      ))}
    </div>
  );
};

export const ServiceListSkeleton = () => (
  <LoadingRegion>
    {repeat(2, (topic) => (
      <div key={topic} className={TOPIC}>
        <span className="flex items-center gap-4 self-start lg:pt-3"><Skeleton className="size-12" /><Skeleton className="h-7 w-40" /></span>
        <div className="divide-y divide-line">
          {repeat(4, (index) => <div key={index} className={ROW}><span className="grid gap-2"><Skeleton className="h-6 w-52" /><Skeleton className="h-5 w-72 max-w-full" /><Skeleton className="h-4 w-32" /></span></div>)}
        </div>
      </div>
    ))}
  </LoadingRegion>
);
