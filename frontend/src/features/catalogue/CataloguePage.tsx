import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { TopicIcon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { categoriesQuery, servicesQuery } from "./queries";
import { SearchForm } from "./SearchForm";
import { ServiceList, ServiceListSkeleton } from "./ServiceList";

const chip =
  "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 font-semibold transition-colors hover:border-brand hover:text-brand aria-[current=true]:border-brand aria-[current=true]:bg-brand aria-[current=true]:text-on-brand";

function TopicFilter({ selected }: { selected?: string }) {
  const { t, pick } = useI18n();
  const { data } = useQuery(categoriesQuery());
  return (
    <nav aria-label={t.admin.topic} className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0">
      <Link to="/services" aria-current={!selected} className={chip}>{t.services.all}</Link>
      {data
        ? data.map(({ id, slug, icon, name }) => (
            <Link key={id} to={`/services?category=${slug}`} aria-current={slug === selected} className={chip}><TopicIcon name={icon} className="size-4.5" />{pick(name)}</Link>
          ))
        : repeat(5, (index) => <Skeleton key={index} className="h-11 w-36 shrink-0 rounded-full" />)}
    </nav>
  );
}

export default function CataloguePage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? undefined;
  const category = params.get("category") ?? undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const { data, error, refetch, isPlaceholderData } = useQuery(servicesQuery({ q, category, page }));

  const goToPage = (next: number) => setParams((current) => ({ ...Object.fromEntries(current), page: String(next) }));

  return (
    <div className="shell grid gap-6 py-10">
      <PageHeader title={t.services.title} lead={t.services.lead} />
      <SearchForm label={t.services.searchLabel} defaultValue={q} />
      <TopicFilter selected={category} />
      {!data && error && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!data && !error && <ServiceListSkeleton />}
      {data && (
        <section aria-busy={isPlaceholderData} className={`grid gap-4 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
          <p role="status" className="text-small font-semibold text-muted">{t.services.count(data.meta.total)}</p>
          {data.items.length > 0
            ? <ServiceList services={data.items} />
            : <EmptyState icon="search" title={t.services.none} text={t.services.noneText} action={<ButtonLink to="/services" variant="secondary">{t.services.clear}</ButtonLink>} />}
          <Pagination meta={data.meta} onPage={goToPage} />
        </section>
      )}
    </div>
  );
}
