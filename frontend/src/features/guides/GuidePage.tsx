import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { ProvenanceBox } from "@/components/shared/TrustBadge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { Steps } from "@/components/ui/Steps";
import { ServiceRow } from "@/features/catalogue/ServiceList";
import { useI18n } from "@/i18n/i18n";
import { ApiError } from "@/lib/api";
import { articleQuery } from "./queries";

export default function GuidePage() {
  const { t, pick, lang } = useI18n();
  const { slug = "" } = useParams();
  const { data, error, refetch } = useQuery(articleQuery(slug));
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return <div className="shell page"><EmptyState isPage icon="book" title={t.guides.notFound} action={<ButtonLink to="/guides">{t.guides.title}</ButtonLink>} /></div>;
  }
  if (!data) return error ? <div className="shell page"><ErrorState error={error} onRetry={() => void refetch()} /></div> : <PageSkeleton />;
  return (
    <article className="shell page">
      <PageHeader title={pick(data.title)} lead={pick(data.summary)} back={{ to: "/guides", label: t.guides.title }} />
      <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <div className="grid gap-10">
          {data.kind === "GUIDE"
            ? <section className="grid gap-5"><h2>{t.services.steps}</h2><Steps items={data.body[lang]} /></section>
            : <div className="grid max-w-prose gap-4 text-lead">{data.body[lang].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
          <ProvenanceBox {...data} />
        </div>
        {data.services.length > 0 && (
          <section className="lg:sticky lg:top-24">
            <h2>{t.guides.services}</h2>
            <ul className="mt-2 divide-y divide-line border-y border-line">{data.services.map((service) => <ServiceRow key={service.id} service={service} />)}</ul>
          </section>
        )}
      </div>
    </article>
  );
}
