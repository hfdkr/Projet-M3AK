import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { Link } from "@/lib/navigation";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import { STATUSES } from "@/types/api";
import { PagedTable } from "./PagedTable";
import { adminRequestsQuery, useAdminKey } from "./queries";

export default function AdminRequestsPage() {
  const { t, pick, formatDate } = useI18n();
  const [params, setParams] = useSearchParams();
  const status = STATUSES.find((value) => value === params.get("status"));
  const q = params.get("q") ?? undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const query = useQuery(adminRequestsQuery(useAdminKey(), { status, q, page }));

  const show = (change: Record<string, string>) => {
    const next = { q: q ?? "", status: status ?? "", ...change };
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
  };

  return (
    <>
      <PageHeader title={t.admin.requests} />
      <form role="search" className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto]" onSubmit={(event) => { event.preventDefault(); show({ q: String(new FormData(event.currentTarget).get("q")).trim() }); }}>
        <Input key={q} label={t.admin.search} name="q" type="search" maxLength={80} placeholder={t.admin.searchHint} defaultValue={q} />
        <Select label={t.admin.status} name="status" value={status ?? ""} onChange={(event) => show({ status: event.target.value })}>
          <option value="">{t.requests.allStatuses}</option>
          {STATUSES.map((value) => <option key={value} value={value}>{t.status[value]}</option>)}
        </Select>
        <Button type="submit" variant="secondary" className="min-h-12">{t.admin.search}</Button>
      </form>
      <PagedTable
        query={query}
        caption={t.admin.requests}
        empty={{ icon: "list", title: t.admin.noRequests }}
        onPage={(next) => show({ page: String(next) })}
        columns={[
          { header: t.requests.reference, cell: ({ id, reference }) => <Link to={`/admin/requests/${id}`} viewTransition className="font-semibold text-brand underline underline-offset-4"><bdi>{reference}</bdi></Link> },
          { header: t.admin.service, cell: ({ service }) => pick(service.name) },
          { header: t.admin.citizen, cell: ({ user }) => user.fullName },
          { header: t.admin.date, cell: ({ createdAt }) => formatDate(createdAt) },
          { header: t.admin.status, cell: (row) => <StatusBadge status={row.status} /> },
        ]}
      />
    </>
  );
}
