import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/Feedback";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useUser } from "@/features/auth/session";
import { TopicGrid } from "@/features/catalogue/TopicGrid";
import { RequestPath } from "@/components/shared/RequestPath";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { RequestList } from "@/features/requests/RequestList";
import { dashboardQuery } from "@/features/requests/queries";
import { useI18n } from "@/i18n/i18n";
import type { Dashboard, RequestSummary } from "@/types/api";
import { FirstRequest } from "./FirstRequest";
import { ShortLists } from "./ShortLists";

/** What a returning citizen comes for: where the request is, and what happens next. */
function LatestRequest({ request }: { request: RequestSummary }) {
  const { t, pick, formatDate } = useI18n();
  const { id, reference, status, updatedAt, service } = request;
  return (
    <section className="card grid gap-7 p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <h2>{pick(service.name)}</h2>
          <p className="text-small text-muted"><bdi>{reference}</bdi>, {formatDate(updatedAt)}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      {status !== "CANCELLED" && <RequestPath status={status} />}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <p className="max-w-xl">{t.statusHelp[status]}</p>
        <ButtonLink to={`/requests/${id}`} variant={status === "ACTION_REQUIRED" ? "primary" : "secondary"}>{t.dashboard.openRequest}</ButtonLink>
      </div>
    </section>
  );
}

const LatestRequestSkeleton = () => (
  <LoadingRegion className="card grid gap-7 p-5 sm:p-8">
    <span className="grid gap-2"><Skeleton className="h-9 w-64 max-w-full" /><Skeleton className="h-4 w-40" /></span>
    <span className="grid grid-cols-4 justify-items-center">{repeat(4, (index) => <Skeleton key={index} className="size-9 rounded-full" />)}</span>
    <Skeleton className="h-6 w-full max-w-lg" />
  </LoadingRegion>
);

function ActionNeeded({ count }: { count: number }) {
  const { t } = useI18n();
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-card bg-warning-soft p-5">
      <Icon name="alert" className="size-7 text-warning" />
      <div className="min-w-56 flex-1"><h2>{t.dashboard.actionTitle(count)}</h2><p>{t.dashboard.actionText}</p></div>
      <ButtonLink to="/requests?status=ACTION_REQUIRED">{t.dashboard.actionLink}</ButtonLink>
    </section>
  );
}

function Requests({ data }: { data: Dashboard }) {
  const { t } = useI18n();
  const [latest, ...others] = data.recentRequests;
  if (!latest) return <FirstRequest />;
  const { actionRequired } = data.counts;
  // The card below already says it when the latest request is the only one waiting.
  const isElsewhere = actionRequired > (latest.status === "ACTION_REQUIRED" ? 1 : 0);
  return (
    <>
      {isElsewhere && <ActionNeeded count={actionRequired} />}
      <LatestRequest request={latest} />
      {others.length > 0 && <section className="grid gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2>{t.dashboard.recent}</h2>
          <Link to="/requests" viewTransition className="text-link inline-flex min-h-11 items-center">{t.common.seeAll}</Link>
        </div>
        <RequestList requests={others} />
      </section>}
    </>
  );
}

function Tools() {
  const { t } = useI18n();
  const tools: { to: string; icon: IconName; title: string; text: string }[] = [
    { to: "/guides", icon: "book", title: t.nav.guides, text: t.dashboard.guidesText },
    { to: "/nearby", icon: "pin", title: t.nav.nearby, text: t.dashboard.nearbyText },
    { to: "/transport", icon: "route", title: t.nav.transport, text: t.dashboard.transportText },
    { to: "/assistant", icon: "chat", title: t.nav.assistant, text: t.dashboard.assistantText },
  ];
  return (
    <section className="grid gap-4">
      <h2>{t.dashboard.tools}</h2>
      <ul className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {tools.map(({ to, icon, title, text }) => (
          <li key={to} className="bg-surface">
            <Link to={to} viewTransition className="group flex h-full gap-4 p-5 hover:bg-brand-soft">
              <Icon name={icon} className="mt-0.5 size-6 text-brand" />
              <span className="grid content-start gap-1"><span className="font-semibold group-hover:text-brand">{title}</span><span className="text-small text-muted">{text}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function DashboardPage() {
  const { t } = useI18n();
  const user = useUser();
  const { data, error, refetch } = useQuery(dashboardQuery(user.id));
  const hasRequests = Boolean(data?.counts.total);
  return (
    <div className="shell page gap-12">
      <PageHeader title={t.dashboard.title(user.fullName.split(" ")[0])} action={hasRequests && <ButtonLink to="/services">{t.dashboard.newRequest}</ButtonLink>} />
      {/* Topics and tools do not wait for the requests. */}
      {data ? <Requests data={data} /> : error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <LatestRequestSkeleton />}
      <ShortLists />
      <section className="grid gap-4"><h2>{t.dashboard.browse}</h2><TopicGrid /></section>
      <Tools />
    </div>
  );
}
