import { Link } from "@/lib/navigation";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TopicTile } from "@/components/shared/TopicTile";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import type { RequestSummary } from "@/types/api";

const ROW = "flex min-h-20 flex-wrap items-center gap-x-4 gap-y-2 p-4 sm:px-5";

export function RequestList({ requests }: { requests: RequestSummary[] }) {
  const { pick, formatDate } = useI18n();
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {requests.map(({ id, reference, status, updatedAt, service }) => (
        <li key={id}>
          <Link to={`/requests/${id}`} viewTransition className={`${ROW} transition-colors hover:bg-sunken`}>
            <TopicTile slug={service.category.slug} icon={service.category.icon} />
            <span className="grid min-w-40 flex-1">
              <span className="font-semibold">{pick(service.name)}</span>
              <span className="text-small text-muted"><bdi>{reference}</bdi>, {formatDate(updatedAt)}</span>
            </span>
            <StatusBadge status={status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const RequestListSkeleton = ({ rows = 3 }: { rows?: number }) => (
  <LoadingRegion className="card divide-y divide-line">
    {repeat(rows, (index) => (
      <div key={index} className={ROW}>
        <Skeleton className="size-12" />
        <span className="grid min-w-40 flex-1 gap-2"><Skeleton className="h-5 w-44" /><Skeleton className="h-4 w-36" /></span>
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
    ))}
  </LoadingRegion>
);
