import { useQuery } from "@tanstack/react-query";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useUser } from "@/features/auth/session";
import { ServiceList, ServiceListSkeleton } from "@/features/catalogue/ServiceList";
import { useI18n } from "@/i18n/i18n";
import { savedQuery } from "./queries";

export default function SavedPage() {
  const { t } = useI18n();
  const { data, error, refetch } = useQuery(savedQuery(useUser().id));
  return (
    <div className="shell page">
      <PageHeader title={t.saved.title} lead={t.saved.lead} />
      {!data && (error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ServiceListSkeleton />)}
      {data?.length === 0 && <EmptyState icon="bookmark" title={t.saved.empty} text={t.saved.emptyText} action={<ButtonLink to="/services">{t.requests.explore}</ButtonLink>} />}
      {data && data.length > 0 && <ServiceList services={data} />}
    </div>
  );
}
