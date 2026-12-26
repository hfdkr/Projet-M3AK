import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation, useParams } from "react-router";
import { RequestPath } from "@/components/shared/RequestPath";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Alert, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useUser } from "@/features/auth/session";
import { useI18n } from "@/i18n/i18n";
import { ApiError, api } from "@/lib/api";
import { useErrorText } from "@/lib/errors";
import type { RequestDetail } from "@/types/api";
import { RequestHistory } from "./RequestHistory";
import { requestKeys, requestQuery } from "./queries";
import { useAction } from "@/lib/useAction";

const LAYOUT = "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]";

function CancelRequest({ request }: { request: RequestDetail }) {
  const { t } = useI18n();
  const user = useUser();
  const client = useQueryClient();
  const toast = useToast();
  const errorText = useErrorText();
  const [isOpen, setOpen] = useState(false);
  const cancel = useAction({
    mutationFn: () => api.post<RequestDetail>(`/requests/${request.id}/cancel`),
    onSuccess: async (updated) => {
      setOpen(false);
      toast(t.requests.cancelled);
      client.setQueryData(requestQuery(user.id, request.id).queryKey, updated);
      await client.invalidateQueries({ queryKey: requestKeys(user.id) });
    },
  });
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>{t.requests.cancel}</Button>
      <Dialog isOpen={isOpen} title={t.requests.cancelTitle} onClose={() => setOpen(false)}>
        <p className="mt-2 text-muted">{t.requests.cancelText}</p>
        {cancel.error && <div className="mt-4"><Alert tone="danger">{errorText(cancel.error)}</Alert></div>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setOpen(false)}>{t.requests.keep}</Button>
          <Button variant="danger" pendingText={cancel.isPending && t.requests.cancelConfirm} onClick={() => cancel.mutate()}>{t.requests.cancelConfirm}</Button>
        </div>
      </Dialog>
    </>
  );
}

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="grid gap-0.5"><dt className="text-small text-muted">{label}</dt><dd className="font-semibold"><bdi>{value}</bdi></dd></div>
);

function RequestContent({ request, wasJustSent }: { request: RequestDetail; wasJustSent: boolean }) {
  const { t, pick, formatDate } = useI18n();
  const { status } = request;
  return (
    <>
      <PageHeader title={pick(request.service.name)} back={{ to: "/requests", label: t.requests.title }} action={<StatusBadge status={status} />} />
      {wasJustSent && <Alert tone="success" title={t.requests.sentTitle}>{t.requests.sentText}</Alert>}
      <div className={LAYOUT}>
        <div className="grid gap-6">
          <section className="card grid gap-6 p-6">
            {status !== "CANCELLED" && <RequestPath status={status} />}
            <div><h2 className="text-h4">{t.requests.next}</h2><p className="mt-1">{t.statusHelp[status]}</p></div>
          </section>
          <RequestHistory history={request.history} />
        </div>
        <aside className="card grid gap-5 p-6">
          <h2 className="text-h3">{t.requests.yourRequest}</h2>
          <dl className="grid gap-4">
            <Fact label={t.requests.reference} value={request.reference} />
            <Fact label={t.requests.sentOn} value={formatDate(request.createdAt)} />
            <Fact label={t.requests.phone} value={request.contactPhone} />
            <Fact label={t.requests.city} value={request.city} />
          </dl>
          <p className="border-t border-line pt-4 break-words whitespace-pre-line">{request.details}</p>
          {request.canCancel && <CancelRequest request={request} />}
        </aside>
      </div>
    </>
  );
}

const RequestSkeleton = () => (
  <LoadingRegion className="grid gap-6">
    <Skeleton className="h-6 w-28" /><Skeleton className="h-11 w-72 max-w-full" />
    <div className={LAYOUT}>
      <div className="card grid gap-6 p-6">
        <div className="grid grid-cols-4 justify-items-center">{repeat(4, (index) => <Skeleton key={index} className="size-9 rounded-full" />)}</div>
        <Skeleton className="h-6 w-2/3" />
      </div>
      <div className="card grid gap-4 p-6">{repeat(4, (index) => <Skeleton key={index} className="h-9 w-40" />)}</div>
    </div>
  </LoadingRegion>
);

export default function RequestPage() {
  const { t } = useI18n();
  const { id = "" } = useParams();
  const { state } = useLocation();
  const user = useUser();
  const { data, error, refetch } = useQuery(requestQuery(user.id, id));
  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return <div className="shell py-10"><EmptyState isPage icon="search" title={t.requests.notFound} action={<ButtonLink to="/requests">{t.requests.title}</ButtonLink>} /></div>;
  }
  return (
    <div className="shell grid gap-6 py-10">
      {data ? <RequestContent request={data} wasJustSent={state?.wasJustSent === true} /> : error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <RequestSkeleton />}
    </div>
  );
}
