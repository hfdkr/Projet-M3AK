import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errors";
import { useAction } from "@/lib/useAction";
import { MESSAGE_STATUSES, type AdminMessage, type MessageStatus } from "@/types/api";
import { adminMessagesQuery, useAdminKey } from "./queries";

export default function AdminMessagesPage() {
  const { t, formatDateTime } = useI18n();
  const key = useAdminKey();
  const client = useQueryClient();
  const toast = useToast();
  const errorText = useErrorText();
  const [filter, setFilter] = useState<{ status?: MessageStatus; page: number }>({ page: 1 });
  const { data, error, refetch } = useQuery(adminMessagesQuery(key, filter));
  const update = useAction({
    mutationFn: ({ id, status }: Pick<AdminMessage, "id" | "status">) => api.patch(`/admin/messages/${id}`, { status }),
    onSuccess: async () => { toast(t.common.saved); await client.invalidateQueries({ queryKey: key }); },
  });
  return (
    <>
      <PageHeader title={t.admin.messages} lead={t.admin.messagesLead} />
      <div className="max-w-xs">
        <Select label={t.admin.status} name="filter" value={filter.status ?? ""} onChange={(event) => setFilter({ status: (event.target.value || undefined) as MessageStatus | undefined, page: 1 })}>
          <option value="">{t.requests.allStatuses}</option>
          {MESSAGE_STATUSES.map((status) => <option key={status} value={status}>{t.admin.messageStatus[status]}</option>)}
        </Select>
      </div>
      {update.error && <Alert tone="danger">{errorText(update.error)}</Alert>}
      {!data && (error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <TableSkeleton />)}
      {data?.items.length === 0 && <EmptyState icon="mail" title={t.admin.noMessages} />}
      <ul className="grid gap-4">
        {data?.items.map((message) => (
          <li key={message.id} className="card grid gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_14rem]">
            <div className="grid content-start gap-2">
              <h2 className="font-sans text-h3">{t.contact.topics[message.topic]}</h2>
              <p className="text-small text-muted"><bdi>{message.reference}</bdi>, {formatDateTime(message.createdAt)}</p>
              <p dir="auto" className="break-words whitespace-pre-line">{message.message}</p>
              <p className="text-small"><strong>{message.fullName}</strong> <a href={`mailto:${message.email}?subject=${encodeURIComponent(`M3ak ${message.reference}`)}`} className="text-link inline-flex min-h-11 items-center break-all"><bdi>{message.email}</bdi></a></p>
            </div>
            <Select label={`${t.admin.status}, ${message.reference}`} name={`status-${message.id}`} value={message.status} disabled={update.isPending} onChange={(event) => update.mutate({ id: message.id, status: event.target.value as MessageStatus })}>
              {MESSAGE_STATUSES.map((status) => <option key={status} value={status}>{t.admin.messageStatus[status]}</option>)}
            </Select>
          </li>
        ))}
      </ul>
      {data && <Pagination meta={data.meta} onPage={(page) => setFilter({ ...filter, page })} />}
    </>
  );
}
