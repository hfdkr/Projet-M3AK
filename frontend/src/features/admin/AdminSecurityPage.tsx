import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errors";
import { PagedTable } from "./PagedTable";
import { blockedIpsQuery, securityEventsQuery, useAdminKey } from "./queries";
import { useAction } from "@/lib/useAction";

function BlockedAddresses() {
  const { t, formatDateTime } = useI18n();
  const key = useAdminKey();
  const client = useQueryClient();
  const toast = useToast();
  const errorText = useErrorText();
  const [page, setPage] = useState(1);
  const release = useAction({
    mutationFn: (id: string) => api.post(`/admin/blocked-ips/${id}/release`),
    onSuccess: async () => {
      toast(t.admin.released);
      await client.invalidateQueries({ queryKey: key });
    },
  });
  return (
    <section className="grid gap-4">
      <div className="max-w-2xl"><h2 className="text-h2">{t.admin.blocked}</h2><p className="text-muted">{t.admin.blockedLead}</p></div>
      {release.error && <Alert tone="danger">{errorText(release.error)}</Alert>}
      <PagedTable
        query={useQuery(blockedIpsQuery(key, page))}
        caption={t.admin.blocked}
        empty={{ icon: "shield", title: t.admin.noBlocked }}
        onPage={setPage}
        columns={[
          { header: t.admin.address, cell: ({ ipAddress }) => <bdi className="font-semibold">{ipAddress}</bdi> },
          { header: t.admin.reason, cell: ({ reason, requestCount }) => <bdi>{reason} ({requestCount})</bdi> },
          { header: t.admin.times, cell: ({ blockCount }) => blockCount },
          { header: t.admin.until, cell: ({ expiresAt }) => formatDateTime(expiresAt) },
          {
            header: t.admin.status,
            cell: ({ id, status }) => status === "ACTIVE"
              ? <Button variant="secondary" disabled={release.isPending} onClick={() => release.mutate(id)}>{t.admin.release}</Button>
              : <Badge className="bg-sunken text-muted">{t.admin.blockStatus[status]}</Badge>,
          },
        ]}
      />
    </section>
  );
}

function Events() {
  const { t, formatDateTime } = useI18n();
  const [page, setPage] = useState(1);
  return (
    <section className="grid gap-4">
      <h2 className="text-h2">{t.admin.events}</h2>
      <PagedTable
        query={useQuery(securityEventsQuery(useAdminKey(), page))}
        caption={t.admin.events}
        empty={{ icon: "shield", title: t.admin.noEvents }}
        onPage={setPage}
        columns={[
          { header: t.admin.date, cell: ({ createdAt }) => formatDateTime(createdAt) },
          { header: t.admin.event, cell: ({ type, detail }) => <bdi className="text-small font-semibold">{type}{detail && `: ${detail}`}</bdi> },
          { header: t.admin.address, cell: ({ ipAddress }) => <bdi>{ipAddress}</bdi> },
          { header: t.admin.target, cell: ({ method, path }) => <bdi className="text-small break-all">{method} {path}</bdi> },
        ]}
      />
    </section>
  );
}

export default function AdminSecurityPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t.admin.security} />
      <BlockedAddresses />
      <Events />
    </>
  );
}
