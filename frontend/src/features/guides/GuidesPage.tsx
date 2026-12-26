import { useQuery } from "@tanstack/react-query";
import { TrustBadge } from "@/components/shared/TrustBadge";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingRegion, Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { Link } from "@/lib/navigation";
import { ARTICLE_KINDS, type ArticleSummary } from "@/types/api";
import { articlesQuery } from "./queries";

const SECTION = "grid gap-x-12 gap-y-3 border-t-2 border-ink py-7 lg:grid-cols-[17rem_minmax(0,1fr)]";
const LIST = "grid gap-x-10 divide-y divide-line sm:grid-cols-2 sm:divide-y-0";

function Item({ article }: { article: ArticleSummary }) {
  const { pick, t } = useI18n();
  return (
    <li>
      <Link to={`/guides/${article.slug}`} viewTransition className="group grid content-start gap-1.5 py-4">
        <h3 className="group-hover:text-brand group-hover:underline group-hover:underline-offset-4">{pick(article.title)}</h3>
        <p className="text-muted">{pick(article.summary)}</p>
        <span className="flex flex-wrap gap-x-4"><TrustBadge trust={article.trust} /><span className="text-small text-muted">{t.services.count(article.serviceSlugs.length)}</span></span>
      </Link>
    </li>
  );
}

export default function GuidesPage() {
  const { t } = useI18n();
  const { data, error, refetch } = useQuery(articlesQuery());
  return (
    <div className="shell page">
      <PageHeader title={t.guides.title} lead={t.guides.lead} />
      {!data && (error ? <ErrorState error={error} onRetry={() => void refetch()} /> : (
        <LoadingRegion className={SECTION}><Skeleton className="h-8 w-40" /><div className={LIST}>{repeat(6, (index) => <div key={index} className="grid gap-2 py-4"><Skeleton className="h-6 w-48" /><Skeleton className="h-5 w-full" /></div>)}</div></LoadingRegion>
      ))}
      {data?.length === 0 && <EmptyState icon="book" title={t.guides.empty} text={t.services.emptyText} />}
      {data && data.length > 0 && (
        <div>
          {ARTICLE_KINDS.map((kind) => {
            const items = data.filter((article) => article.kind === kind);
            return items.length > 0 && (
              <section key={kind} className={SECTION}>
                <div className="lg:pt-3"><h2>{t.guides.kinds[kind].title}</h2><p className="mt-1 max-w-prose text-small text-muted">{t.guides.kinds[kind].text}</p></div>
                <ul className={LIST}>{items.map((article) => <Item key={article.id} article={article} />)}</ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
