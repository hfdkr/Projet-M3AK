import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Alert, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { Khatam } from "@/components/ui/Khatam";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { ApiError } from "@/lib/api";
import type { ServiceDetail } from "@/types/api";
import { serviceQuery } from "./queries";

const LAYOUT = "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]";

function OfficialLink({ url, label, variant }: { url: string; label: string; variant: "primary" | "secondary" }) {
  const { t } = useI18n();
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, "w-full")}>
      {label}<Icon name="external" className="size-4" /><span className="sr-only">({t.common.opensNewTab})</span>
    </a>
  );
}

function ServiceSkeleton() {
  return (
    <LoadingRegion className="grid gap-8">
      <div className="grid gap-3"><Skeleton className="h-6 w-28" /><Skeleton className="h-11 w-80 max-w-full" /><Skeleton className="h-6 w-full max-w-xl" /></div>
      <div className={LAYOUT}>
        <div className="card grid gap-4 p-6">{repeat(4, (index) => <Skeleton key={index} className="h-6 w-2/3" />)}</div>
        <div className="card grid gap-4 p-6"><Skeleton className="h-11" /><Skeleton className="h-4 w-3/4" /></div>
      </div>
    </LoadingRegion>
  );
}

function ServiceContent({ service }: { service: ServiceDetail }) {
  const { t, lang, pick } = useI18n();
  const { requirements, steps, officialUrl, isRequestable, category } = service;
  return (
    <>
      <PageHeader title={pick(service.name)} lead={pick(service.summary)} back={{ to: `/services?category=${category.slug}`, label: pick(category.name) }} />
      <div className={LAYOUT}>
        <div className="card divide-y divide-line">
          {requirements[lang].length > 0 && (
            <section className="grid gap-4 p-6">
              <h2 className="text-h3">{t.services.prepare}</h2>
              <ul className="grid gap-3">
                {requirements[lang].map((item) => (
                  <li key={item} className="flex gap-3"><Icon name="check" className="mt-0.5 size-5 text-brand" />{item}</li>
                ))}
              </ul>
              <p className="text-small text-muted">{t.services.indicative}</p>
            </section>
          )}
          {steps[lang].length > 0 && (
            <section className="grid gap-4 p-6">
              <h2 className="text-h3">{t.services.steps}</h2>
              <ol className="grid gap-4">
                {steps[lang].map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <Khatam className="size-9 text-brand"><span className="text-small font-bold text-on-brand">{index + 1}</span></Khatam>
                    <span className="pt-1.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
        <aside className="card grid gap-4 p-6 lg:sticky lg:top-24">
          {isRequestable && <ButtonLink to={`/services/${service.slug}/request`}>{t.services.start}</ButtonLink>}
          {!isRequestable && <Alert>{t.services.officialNote}</Alert>}
          {officialUrl && <OfficialLink url={officialUrl} label={isRequestable ? t.services.more : t.services.official} variant={isRequestable ? "secondary" : "primary"} />}
        </aside>
      </div>
    </>
  );
}

export default function ServicePage() {
  const { t } = useI18n();
  const { slug = "" } = useParams();
  const { data, error, refetch } = useQuery(serviceQuery(slug));
  const isMissing = error instanceof ApiError && (error.status === 404 || error.status === 400);
  // A withdrawn service must not survive in the cache of a returning visitor.
  if (isMissing) {
    return <div className="shell py-10"><EmptyState isPage icon="search" title={t.services.notFound} action={<ButtonLink to="/services">{t.nav.services}</ButtonLink>} /></div>;
  }
  return (
    <div className="shell grid gap-8 py-10">
      {data ? <ServiceContent service={data} /> : error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ServiceSkeleton />}
    </div>
  );
}
