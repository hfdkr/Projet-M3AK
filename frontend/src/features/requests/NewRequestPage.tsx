import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams } from "react-router";
import { useNavigate } from "@/lib/navigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Alert, EmptyState, ErrorState } from "@/components/ui/Feedback";
import { Input, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { useUser } from "@/features/auth/session";
import { serviceQuery } from "@/features/catalogue/queries";
import { useI18n } from "@/i18n/i18n";
import { ApiError, api, isTransient } from "@/lib/api";
import { useErrorText, useFieldErrors } from "@/lib/errors";
import { readForm } from "@/lib/forms";
import type { RequestDetail, ServiceDetail } from "@/types/api";
import { requestKeys, requestQuery } from "./queries";
import { useAction } from "@/lib/useAction";

const DETAILS_MAX = 2000;

function RequestForm({ service }: { service: ServiceDetail }) {
  const { t } = useI18n();
  const user = useUser();
  const client = useQueryClient();
  const navigate = useNavigate();
  const errorText = useErrorText();
  // One id per opened form: if an answer gets lost and the citizen sends again, the server
  // recognises the form and returns the first request.
  const [submissionId] = useState(() => crypto.randomUUID());
  const send = useAction({
    mutationFn: (body: Record<"details" | "contactPhone" | "city", string>) => api.post<RequestDetail>("/requests", { ...body, submissionId, serviceId: service.id }),
    onSuccess: (request) => {
      void client.invalidateQueries({ queryKey: requestKeys(user.id) });
      client.setQueryData(requestQuery(user.id, request.id).queryKey, request);
      void navigate(`/requests/${request.id}`, { replace: true, state: { wasJustSent: true } });
    },
  });
  const fieldError = useFieldErrors(send.error);
  return (
    <form className="card grid max-w-2xl gap-6 p-6 sm:p-8" onSubmit={(event) => send.mutate(readForm(event, "details", "contactPhone", "city"))}>
      {send.error && (
        <Alert tone="danger">
          {errorText(send.error)}
          {isTransient(send.error) && <span className="mt-1 block">{t.requests.keptNote}</span>}
        </Alert>
      )}
      <Textarea label={t.requests.details} name="details" hint={t.requests.detailsHint} required minLength={10} maxLength={DETAILS_MAX} error={fieldError("details")} />
      <div className="grid items-end gap-6 sm:grid-cols-2">
        <Input label={t.requests.phone} name="contactPhone" type="tel" dir="ltr" autoComplete="tel" hint={t.requests.phoneHint} required defaultValue={user.phone ?? ""} error={fieldError("contactPhone")} />
        <Input label={t.requests.city} name="city" autoComplete="address-level2" required minLength={2} maxLength={80} defaultValue={user.city ?? ""} error={fieldError("city")} />
      </div>
      <Button type="submit" className="justify-self-start" pendingText={send.isPending && t.requests.sending}>{t.requests.send}</Button>
    </form>
  );
}

export default function NewRequestPage() {
  const { t, pick } = useI18n();
  const { slug = "" } = useParams();
  const { data, error, refetch } = useQuery(serviceQuery(slug));
  const isMissing = error instanceof ApiError && error.status === 404;
  if (isMissing || data?.isRequestable === false) {
    return <div className="shell page"><EmptyState isPage icon="search" title={isMissing ? t.services.notFound : t.errors.codes.NOT_REQUESTABLE} action={<ButtonLink to="/services">{t.nav.services}</ButtonLink>} /></div>;
  }
  return (
    <div className="shell page">
      <PageHeader title={t.requests.formTitle} lead={data ? pick(data.name) : undefined} back={{ to: `/services/${slug}`, label: t.common.back }} />
      {data ? <RequestForm service={data} /> : error ? <ErrorState error={error} onRetry={() => void refetch()} /> : (
        <LoadingRegion className="card grid max-w-2xl gap-6 p-8"><Skeleton className="h-36" /><Skeleton className="h-12" /><Skeleton className="h-12 w-44" /></LoadingRegion>
      )}
    </div>
  );
}
