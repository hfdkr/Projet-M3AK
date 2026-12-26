import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { useUser } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { STATUSES, type RequestStatus } from "@/types/api";
import { requestsQuery } from "./queries";
import { RequestList, RequestListSkeleton } from "./RequestList";

export default function RequestsPage() {
  const { t } = useI18n();
  const user = useUser();
  const [params, setParams] = useSearchParams();
  const status = STATUSES.find((value) => value === params.get("status"));
  const page = Math.max(1, Number(params.get("page")) || 1);
  const { data, error, refetch } = useQuery(requestsQuery(user.id, { status, page }));
  const hasNone = data?.meta.total === 0 && !status;

  const show = (next: { status?: RequestStatus | ""; page?: number }) =>
    setParams({ ...(next.status && { status: next.status }), ...(next.page && { page: String(next.page) }) });

  return (
    <div className="shell grid gap-6 py-10">
      <PageHeader title={t.requests.title} action={!hasNone && <ButtonLink to="/services">{t.dashboard.newRequest}</ButtonLink>} />
      {!hasNone && (
        <div className="max-w-xs">
          <Select label={t.requests.filter} name="status" value={status ?? ""} onChange={(event) => show({ status: event.target.value as RequestStatus | "" })}>
            <option value="">{t.requests.allStatuses}</option>
            {STATUSES.map((value) => <option key={value} value={value}>{t.status[value]}</option>)}
          </Select>
        </div>
      )}
      {!data && error && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!data && !error && <RequestListSkeleton rows={5} />}
      {hasNone && <EmptyState icon="list" title={t.requests.empty} text={t.requests.emptyText} action={<ButtonLink to="/services">{t.requests.explore}</ButtonLink>} />}
      {data && !hasNone && (data.items.length > 0 ? <RequestList requests={data.items} /> : <EmptyState icon="list" title={t.requests.emptyFilter} />)}
      {data && <Pagination meta={data.meta} onPage={(next) => show({ status, page: next })} />}
    </div>
  );
}
