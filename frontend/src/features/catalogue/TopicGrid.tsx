import { useQuery } from "@tanstack/react-query";
import { TopicTile } from "@/components/shared/TopicTile";
import { ErrorState } from "@/components/ui/Feedback";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import { categoriesQuery } from "./queries";

const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-x-6 gap-y-1";
const ITEM = "flex min-h-18 items-center gap-4 rounded-control py-2";

export function TopicGrid() {
  const { t, pick } = useI18n();
  const { data, error, refetch } = useQuery(categoriesQuery());
  if (data) {
    return (
      <ul className={GRID}>
        {data.map(({ id, slug, icon, name, serviceCount }) => (
          <li key={id}>
            <Link to={`/services?category=${slug}`} viewTransition className={`${ITEM} group`}>
              <TopicTile slug={slug} icon={icon} className="transition-transform duration-300 group-hover:rotate-45 [&_span]:transition-transform [&_span]:duration-300 group-hover:[&_span]:-rotate-45" />
              <span className="grid min-w-0"><span className="font-semibold group-hover:text-brand">{pick(name)}</span><span className="text-small text-muted">{t.services.count(serviceCount)}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  return (
    <LoadingRegion className={GRID}>
      {repeat(16, (index) => <div key={index} className={ITEM}><Skeleton className="size-12" /><span className="grid gap-2"><Skeleton className="h-5 w-32" /><Skeleton className="h-4 w-20" /></span></div>)}
    </LoadingRegion>
  );
}
