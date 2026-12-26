import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Alert } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { useErrorText } from "@/lib/errors";
import { readForm } from "@/lib/forms";
import { useAction } from "@/lib/useAction";
import type { AdminUser } from "@/types/api";
import { PagedTable } from "./PagedTable";
import { adminUsersQuery, useAdminKey } from "./queries";

export default function AdminUsersPage() {
  const { t, formatDate } = useI18n();
  const key = useAdminKey();
  const client = useQueryClient();
  const toast = useToast();
  const errorText = useErrorText();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? undefined;
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<AdminUser | null>(null);
  const query = useQuery(adminUsersQuery(key, { q, page }));
  const change = useAction({
    mutationFn: ({ id, isActive }: Pick<AdminUser, "id" | "isActive">) => api.patch(`/admin/users/${id}`, { isActive }),
    onSuccess: async () => { setTarget(null); toast(t.common.saved); await client.invalidateQueries({ queryKey: key }); },
  });
  return (
    <>
      <PageHeader title={t.admin.users} />
      <form role="search" className="grid items-end gap-4 sm:grid-cols-[minmax(0,24rem)_auto] sm:justify-start" onSubmit={(event) => { const { q: next } = readForm(event, "q"); setPage(1); setParams(next ? { q: next } : {}); }}>
        <Input key={q} label={t.admin.search} name="q" type="search" maxLength={80} placeholder={t.admin.userSearchHint} defaultValue={q} />
        <Button type="submit" variant="secondary" className="min-h-12">{t.admin.search}</Button>
      </form>
      <PagedTable
        query={query} caption={t.admin.users} empty={{ icon: "user", title: t.admin.noUsers }} onPage={setPage}
        columns={[
          { header: t.admin.name, cell: ({ fullName }) => <strong>{fullName}</strong> },
          { header: t.admin.email, cell: ({ email }) => <bdi className="break-all">{email}</bdi> },
          { header: t.admin.role, cell: ({ role }) => t.admin.roles[role] },
          { header: t.admin.requestCount, cell: ({ _count }) => _count.requests },
          { header: t.admin.joined, cell: ({ createdAt }) => formatDate(createdAt) },
          { header: t.admin.access, cell: (user) => user.role === "ADMIN" ? "" : user.isActive
            ? <Button variant="quiet" aria-label={`${t.admin.suspend}: ${user.fullName}`} onClick={() => { change.reset(); setTarget(user); }}>{t.admin.suspend}</Button>
            : <Button variant="secondary" aria-label={`${t.admin.restore}: ${user.fullName}`} disabled={change.isPending} onClick={() => change.mutate({ id: user.id, isActive: true })}>{t.admin.restore}</Button> },
        ]}
      />
      <Dialog isOpen={target !== null} title={t.admin.suspendTitle} onClose={() => setTarget(null)}>
        <p className="mt-2"><strong>{target?.fullName}</strong></p>
        <p className="mt-1 text-muted">{t.admin.suspendText}</p>
        {change.error && <div className="mt-4"><Alert tone="danger">{errorText(change.error)}</Alert></div>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={() => setTarget(null)}>{t.common.cancel}</Button>
          <Button variant="danger" pendingText={change.isPending && t.common.saving} onClick={() => target && change.mutate({ id: target.id, isActive: false })}>{t.admin.suspend}</Button>
        </div>
      </Dialog>
    </>
  );
}
