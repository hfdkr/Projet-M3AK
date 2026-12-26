import { useQuery } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import { useParams } from "react-router";
import { ProvenanceBox, TrustBadge } from "@/components/shared/TrustBadge";
import { TopicTile } from "@/components/shared/TopicTile";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { Steps } from "@/components/ui/Steps";
import { SaveButton } from "@/features/saved/SaveButton";
import { useI18n } from "@/i18n/i18n";
import { ApiError } from "@/lib/api";
import { Link } from "@/lib/navigation";
import type { ServiceDetail } from "@/types/api";
import { serviceQuery } from "./queries";
import { recordVisit } from "./recentServices";
import { ServiceRow } from "./ServiceList";

const LAYOUT = "grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]";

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
      <div className="grid gap-3"><Skeleton className="h-6 w-28" /><Skeleton className="h-12 w-96 max-w-full" /><Skeleton className="h-6 w-full max-w-xl" /></div>
      <div className={LAYOUT}>
        <div className="grid gap-4">{repeat(6, (index) => <Skeleton key={index} className="h-6 w-2/3" />)}</div>
        <div className="grid gap-4"><Skeleton className="h-12" /><Skeleton className="h-24" /></div>
      </div>
    </LoadingRegion>
  );
}

const Checklist = ({ items }: { items: string[] }) => (
  <ul className="grid gap-3">
    {items.map((item) => <li key={item} className="flex gap-3"><Icon name="check" className="mt-0.5 size-5 text-success" /><span className="max-w-prose">{item}</span></li>)}
  </ul>
);

const Fact = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-t border-line py-4"><dt className="text-small text-muted">{title}</dt><dd className="mt-0.5 font-medium">{children}</dd></div>
);

/** What a person decides first: is it for me, what does it cost, where do I start. */
function Summary({ service }: { service: ServiceDetail }) {
  const { t, pick } = useI18n();
  const { slug, audience, fees, contact, officialUrl, isRequestable } = service;
  return (
    <aside className="grid gap-5 lg:sticky lg:top-24">
      <div className="grid gap-3">
        {isRequestable
          ? <ButtonLink to={`/services/${slug}/request`} className="min-h-13">{t.services.start}</ButtonLink>
          : <p className="border-s-4 border-turquoise ps-4">{t.services.officialNote}</p>}
        {officialUrl && <OfficialLink url={officialUrl} label={isRequestable ? t.services.more : t.services.official} variant={isRequestable ? "secondary" : "primary"} />}
        <SaveButton service={service} />
      </div>
      <dl>
        {audience && <Fact title={t.services.audience}>{pick(audience)}</Fact>}
        <Fact title={t.services.fees}>{fees ? pick(fees) : t.services.feesUnknown}</Fact>
        <Fact title={t.services.availability}>{isRequestable ? t.services.availableHere : t.services.availableOfficial}</Fact>
        {contact && (
          <Fact title={t.services.contact}>
            {contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="text-link flex min-h-11 items-center gap-2"><Icon name="phone" className="size-4" /><bdi>{contact.phone}</bdi></a>}
            {contact.email && <a href={`mailto:${contact.email}`} className="text-link flex min-h-11 items-center gap-2 break-all"><Icon name="mail" className="size-4" /><bdi>{contact.email}</bdi></a>}
          </Fact>
        )}
      </dl>
    </aside>
  );
}

function ServiceContent({ service }: { service: ServiceDetail }) {
  const { t, lang, pick } = useI18n();
  const { requirements, steps, eligibility, category, related, guides } = service;
  return (
    <>
      <div className="flex items-start gap-6">
        <div className="min-w-0 flex-1">
          <PageHeader title={pick(service.name)} lead={pick(service.summary)} back={{ to: `/services?category=${category.slug}`, label: pick(category.name) }} />
          <p className="mt-3"><TrustBadge trust={service.trust} /></p>
        </div>
        <TopicTile slug={category.slug} icon={category.icon} size="lg" className="max-md:hidden" />
      </div>
      <div className={LAYOUT}>
        <div className="grid gap-10 max-lg:order-2">
          {eligibility[lang].length > 0 && <section className="grid gap-4"><h2>{t.services.eligibility}</h2><Checklist items={eligibility[lang]} /></section>}
          {requirements[lang].length > 0 && (
            <section className="grid gap-4"><h2>{t.services.prepare}</h2><Checklist items={requirements[lang]} /><p className="text-small text-muted">{t.services.indicative}</p></section>
          )}
          {steps[lang].length > 0 && <section className="grid gap-5"><h2>{t.services.steps}</h2><Steps items={steps[lang]} /></section>}
          <ProvenanceBox {...service} />
        </div>
        <Summary service={service} />
      </div>
      {(related.length > 0 || guides.length > 0) && (
        <div className="grid gap-x-16 gap-y-8 border-t-2 border-ink pt-8 lg:grid-cols-2">
          {related.length > 0 && <section><h2>{t.services.related}</h2><ul className="mt-2 divide-y divide-line">{related.map((item) => <ServiceRow key={item.id} service={item} />)}</ul></section>}
          {guides.length > 0 && (
            <section>
              <h2>{t.services.inGuides}</h2>
              <ul className="mt-2 divide-y divide-line">
                {guides.map(({ slug, title, summary }) => (
                  <li key={slug}><Link to={`/guides/${slug}`} viewTransition className="group grid gap-0.5 py-4"><h3 className="text-h4 group-hover:text-brand group-hover:underline">{pick(title)}</h3><span className="text-muted">{pick(summary)}</span></Link></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}

export default function ServicePage() {
  const { t } = useI18n();
  const { slug = "" } = useParams();
  const { data, error, refetch } = useQuery(serviceQuery(slug));
  const loadedSlug = data?.slug;
  useEffect(() => { if (loadedSlug) recordVisit(loadedSlug); }, [loadedSlug]);
  const isMissing = error instanceof ApiError && (error.status === 404 || error.status === 400);
  // A withdrawn service must not survive in the cache of a returning visitor.
  if (isMissing) {
    return <div className="shell page"><EmptyState isPage icon="search" title={t.services.notFound} action={<ButtonLink to="/services">{t.nav.services}</ButtonLink>} /></div>;
  }
  return (
    <div className="shell page">
      {data ? <ServiceContent service={data} /> : error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ServiceSkeleton />}
    </div>
  );
}
