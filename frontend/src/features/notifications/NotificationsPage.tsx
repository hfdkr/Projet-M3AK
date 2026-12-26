import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { useUser } from "@/features/auth/session";
import { requestKeys } from "@/features/requests/queries";
import { RequestListSkeleton } from "@/features/requests/RequestList";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { Link } from "@/lib/navigation";
import { useAction } from "@/lib/useAction";
import { notificationKeys, notificationsQuery } from "./queries";

export default function NotificationsPage() {
  const { t, pick, formatDateTime } = useI18n();
  const user = useUser();
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery(notificationsQuery(user.id, page));
  const read = useAction({
    mutationFn: (id?: string) => api.post("/notifications/read", id ? { id } : {}),
    onSuccess: () => client.invalidateQueries({ queryKey: notificationKeys(user.id) }),
  });
  const open = (id: string, isUnread: boolean) => {
    if (isUnread) read.mutate(id);
    void client.invalidateQueries({ queryKey: requestKeys(user.id) });
  };
  return (
    <div className="shell page max-w-4xl">
      <PageHeader title={t.nav.notifications} lead={t.notifications.lead} action={(data?.meta.unread ?? 0) > 0 && <Button variant="secondary" pendingText={read.isPending && t.common.saving} onClick={() => read.mutate(undefined)}>{t.notifications.readAll}</Button>} />
      {!data && (error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <RequestListSkeleton />)}
      {data?.items.length === 0 && <EmptyState icon="bell" title={t.notifications.empty} text={t.notifications.emptyText} />}
      {data && data.items.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {data.items.map(({ id, status, readAt, createdAt, request }) => (
            <li key={id}>
              <Link to={`/requests/${request.id}`} viewTransition onClick={() => open(id, !readAt)} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 hover:bg-sunken sm:px-3">
                <span aria-hidden="true" className={`size-2.5 rotate-45 ${readAt ? "bg-line" : "bg-danger"}`} />
                <span className="grid min-w-44 flex-1"><span className={readAt ? "" : "font-semibold"}>{!readAt && <span className="sr-only">{t.notifications.new}: </span>}{pick(request.service.name)}</span><span className="text-small text-muted"><bdi>{request.reference}</bdi>, {formatDateTime(createdAt)}</span></span>
                <StatusBadge status={status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination meta={data.meta} onPage={setPage} />}
    </div>
  );
}
