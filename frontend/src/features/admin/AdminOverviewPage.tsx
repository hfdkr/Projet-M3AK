import { useQuery } from "@tanstack/react-query";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TrustBadge } from "@/components/shared/TrustBadge";
import { TableSkeleton } from "@/components/ui/DataTable";
import { ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import { TRUST_LEVELS, type AdminOverview } from "@/types/api";
import { adminOverviewQuery, useAdminKey } from "./queries";

/** What needs a decision today, first; what happened, after. */
function Waiting({ data }: { data: AdminOverview }) {
  const { t, formatDate } = useI18n();
  const { byStatus, oldestWaiting } = data.requests;
  const rows = [
    { to: "/admin/requests?status=SUBMITTED", label: t.admin.toOpen, count: byStatus.SUBMITTED ?? 0, note: oldestWaiting && t.admin.oldest(formatDate(oldestWaiting.createdAt)) },
    { to: "/admin/requests?status=IN_REVIEW", label: t.admin.toDecide, count: byStatus.IN_REVIEW ?? 0 },
    { to: "/admin/messages", label: t.admin.newMessages, count: data.newMessages },
    { to: "/admin/security", label: t.admin.activeBlocks, count: data.security.activeBlocks, note: t.admin.dayEvents(data.security.dayEvents) },
  ];
  return (
    <ul className="card divide-y divide-line">
      {rows.map(({ to, label, count, note }) => (
        <li key={to}><Link to={to} viewTransition className="group flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-sunken sm:px-6"><span className={`min-w-12 text-h2 font-semibold tabular-nums ${count > 0 ? "text-brand" : "text-muted"}`}>{count}</span><span className="grid"><span className="font-semibold group-hover:underline">{label}</span>{note && <span className="text-small text-muted">{note}</span>}</span></Link></li>
      ))}
    </ul>
  );
}

export default function AdminOverviewPage() {
  const { t, pick, formatDateTime } = useI18n();
  const { data, error, refetch } = useQuery(adminOverviewQuery(useAdminKey()));
  if (!data) return <><PageHeader title={t.admin.overview} />{error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <TableSkeleton />}</>;
  return (
    <>
      <PageHeader title={t.admin.overview} lead={t.admin.userCount(data.users)} />
      <Waiting data={data} />
      <div className="grid items-start gap-8 xl:grid-cols-2">
        <section className="grid gap-3">
          <h2>{t.admin.activity}</h2>
          {data.activity.length === 0 && <p className="text-muted">{t.admin.noActivity}</p>}
          <ul className="divide-y divide-line">
            {data.activity.map(({ id, toStatus, createdAt, changedBy, request }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <span className="grid min-w-0"><Link to={`/admin/requests/${request.id}`} className="text-link w-fit">{pick(request.service.name)}</Link><span className="text-small text-muted">{formatDateTime(createdAt)}{changedBy && `, ${t.admin.by(changedBy.fullName)}`}</span></span>
                <StatusBadge status={toStatus} />
              </li>
            ))}
          </ul>
        </section>
        <div className="grid gap-8">
          <section className="grid gap-3">
            <h2>{t.admin.checks}</h2>
            <ul className="divide-y divide-line">{TRUST_LEVELS.map((trust) => <li key={trust} className="flex items-center justify-between py-3"><TrustBadge trust={trust} /><span className="font-semibold tabular-nums">{data.services.byTrust[trust] ?? 0}</span></li>)}</ul>
          </section>
          <section className="grid gap-3">
            <h2>{t.admin.mostViewed}</h2>
            {data.services.popular.length === 0 && <p className="text-muted">{t.admin.noActivity}</p>}
            <ol className="divide-y divide-line">{data.services.popular.map(({ id, slug, name, views }) => <li key={id} className="flex items-center justify-between gap-4 py-3"><Link to={`/services/${slug}`} className="text-link">{pick(name)}</Link><span className="font-semibold tabular-nums">{views}</span></li>)}</ol>
          </section>
        </div>
      </div>
    </>
  );
}
