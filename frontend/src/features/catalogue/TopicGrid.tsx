import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { ErrorState } from "@/components/ui/Feedback";
import { TopicIcon } from "@/components/ui/Icon";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { categoriesQuery } from "./queries";

const GRID = "grid gap-3 sm:grid-cols-2 lg:grid-cols-4";
const TILE = "card flex min-h-20 items-center gap-3 p-4";

export function TopicGrid() {
  const { t, pick } = useI18n();
  const { data, error, refetch } = useQuery(categoriesQuery());
  if (data) {
    return (
      <ul className={GRID}>
        {data.map(({ id, slug, icon, name, serviceCount }) => (
          <li key={id}>
            <Link to={`/services?category=${slug}`} viewTransition className={`${TILE} group h-full transition-colors hover:border-brand`}>
              <TopicIcon name={icon} className="size-6 text-brand" />
              <span className="grid"><span className="font-bold group-hover:text-brand">{pick(name)}</span><span className="text-small text-muted">{t.services.count(serviceCount)}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  return (
    <LoadingRegion className={GRID}>
      {repeat(8, (index) => <div key={index} className={TILE}><Skeleton className="size-6" /><span className="grid gap-2"><Skeleton className="h-5 w-32" /><Skeleton className="h-4 w-20" /></span></div>)}
    </LoadingRegion>
  );
}
