import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/DataTable";
import { Alert, ErrorState } from "@/components/ui/Feedback";
import { Select, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { RequestHistory } from "@/features/requests/RequestHistory";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errors";
import { readForm } from "@/lib/forms";
import type { AdminRequestDetail } from "@/types/api";
import { adminRequestQuery, useAdminKey } from "./queries";
import { useAction } from "@/lib/useAction";

function StatusForm({ request }: { request: AdminRequestDetail }) {
  const { t } = useI18n();
  const key = useAdminKey();
  const client = useQueryClient();
  const toast = useToast();
  const errorText = useErrorText();
  const update = useAction({
    mutationFn: ({ status, note }: { status: string; note: string }) => api.patch<AdminRequestDetail>(`/admin/requests/${request.id}/status`, { status, ...(note && { note }) }),
    onSuccess: async (updated) => {
      toast(t.admin.changed);
      client.setQueryData(adminRequestQuery(key, request.id).queryKey, updated);
      await client.invalidateQueries({ queryKey: [...key, "requests"] });
    },
  });
  if (request.allowedStatuses.length === 0) return <Alert>{t.admin.final}</Alert>;
  return (
    <form key={request.status} className="card grid gap-5 p-6" onSubmit={(event) => update.mutate(readForm(event, "status", "note"))}>
      <h2 className="text-h2">{t.admin.decide}</h2>
      {update.error && <Alert tone="danger">{errorText(update.error)}</Alert>}
      <Select label={t.admin.newStatus} name="status">{request.allowedStatuses.map((status) => <option key={status} value={status}>{t.status[status]}</option>)}</Select>
      <Textarea label={t.admin.note} name="note" rows={4} maxLength={1000} hint={t.admin.noteHint} />
      <Button type="submit" pendingText={update.isPending && t.common.saving}>{t.admin.update}</Button>
    </form>
  );
}

export default function AdminRequestPage() {
  const { t, pick, formatDateTime } = useI18n();
  const { id = "" } = useParams();
  const { data, error, refetch } = useQuery(adminRequestQuery(useAdminKey(), id));
  if (!data) return error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <TableSkeleton rows={4} />;
  return (
    <>
      <PageHeader title={data.reference} lead={`${pick(data.service.name)}, ${formatDateTime(data.createdAt)}`} back={{ to: "/admin/requests", label: t.admin.requests }} action={<StatusBadge status={data.status} />} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-6">
          <section className="card grid gap-4 p-6">
            <h2 className="text-h2">{data.user.fullName}</h2>
            <p className="text-muted"><bdi>{data.user.email}</bdi>, <bdi>{data.contactPhone}</bdi>, {data.city}</p>
            <p className="border-t border-line pt-4 break-words whitespace-pre-line">{data.details}</p>
          </section>
          <RequestHistory history={data.history} />
        </div>
        <StatusForm request={data} />
      </div>
    </>
  );
}
