import { useQuery } from "@tanstack/react-query";
import { startTransition, useOptimistic } from "react";
import { useSearchParams } from "react-router";
import { TopicTile } from "@/components/shared/TopicTile";
import { ButtonLink } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Field";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton, repeat } from "@/components/ui/Skeleton";
import { useI18n } from "@/i18n/i18n";
import { Link, useNavigate } from "@/lib/navigation";
import { categoriesQuery, servicesQuery } from "./queries";
import { SearchForm } from "./SearchForm";
import { ServiceList, ServiceListSkeleton } from "./ServiceList";

const CHIP =
  "inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-surface py-1 ps-1.5 pe-4 font-medium transition-colors hover:border-brand aria-[current=true]:border-brand aria-[current=true]:bg-brand-soft aria-[current=true]:font-semibold aria-[current=true]:text-brand";

/** Ticks at once; the address, which holds the filter, follows a moment later. */
function FilterBox({ label, isOn, onChange }: { label: string; isOn: boolean; onChange: (isOn: boolean) => Promise<void> | void }) {
  const [isTicked, setTicked] = useOptimistic(isOn);
  const toggle = (next: boolean) =>
    startTransition(async () => {
      setTicked(next);
      await onChange(next);
    });
  return <Checkbox label={label} checked={isTicked} onChange={(event) => toggle(event.target.checked)} />;
}

/** A native list on phones, where sixteen chips would push the services off the screen. */
function TopicFilter({ selected, q }: { selected?: string; q?: string }) {
  const { t, pick } = useI18n();
  const navigate = useNavigate();
  const { data } = useQuery(categoriesQuery());
  const address = (category?: string) => {
    const query = new URLSearchParams({ ...(category && { category }), ...(q && { q }) }).toString();
    return query ? `/services?${query}` : "/services";
  };
  return (
    <>
      <div className="grid gap-1.5 md:hidden">
        <label htmlFor="topic-filter" className="font-semibold">{t.services.topic}</label>
        <select id="topic-filter" value={selected ?? ""} onChange={(event) => void navigate(address(event.target.value))} className="min-h-12 w-full rounded-control border border-line-strong bg-surface px-3">
          <option value="">{t.services.all}</option>
          {data?.map(({ id, slug, name, serviceCount }) => <option key={id} value={slug}>{pick(name)} ({serviceCount})</option>)}
        </select>
      </div>
      <nav aria-label={t.services.topic} className="hidden flex-wrap gap-2 md:flex">
        <Link to={address()} aria-current={!selected} className={`${CHIP} ps-4`}>{t.services.all}</Link>
        {data
          ? data.map(({ id, slug, icon, name }) => <Link key={id} to={address(slug)} aria-current={slug === selected} className={CHIP}><TopicTile slug={slug} icon={icon} size="sm" />{pick(name)}</Link>)
          : repeat(8, (index) => <Skeleton key={index} className="h-11 w-40" />)}
      </nav>
    </>
  );
}

export default function CataloguePage() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? undefined;
  const category = params.get("category") ?? undefined;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const onlyOnline = params.get("online") === "1";
  const onlyVerified = params.get("verified") === "1";
  const { data, error, refetch, isPlaceholderData } = useQuery(servicesQuery({ q, category, online: onlyOnline, verified: onlyVerified, page }));

  const change = (key: string, value: string | null) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== "page") next.delete("page");
      return next;
    }, { preventScrollReset: key !== "page" });

  const shown = data?.items;
  const isFiltered = Boolean(q || category || onlyOnline || onlyVerified);
  return (
    <div className="shell page">
      <PageHeader title={t.services.title} lead={t.services.lead} />
      <div className="grid gap-5">
        <div className="max-w-3xl"><SearchForm label={t.services.searchLabel} defaultValue={q} /></div>
        <TopicFilter selected={category} q={q} />
        <div className="flex flex-wrap gap-x-8 gap-y-1">
          <FilterBox label={t.services.onlyOnline} isOn={onlyOnline} onChange={(isOn) => change("online", isOn ? "1" : null)} />
          <FilterBox label={t.services.onlyVerified} isOn={onlyVerified} onChange={(isOn) => change("verified", isOn ? "1" : null)} />
        </div>
      </div>
      {!shown && error && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!shown && !error && <ServiceListSkeleton />}
      {shown && (
        <section aria-label={t.services.title} aria-busy={isPlaceholderData} className={`grid grid-cols-[minmax(0,1fr)] gap-4 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center gap-x-6">
            <p role="status" className="font-semibold">{t.services.count(data!.meta.total)}</p>
            {isFiltered && <Link to="/services" preventScrollReset className="text-link inline-flex min-h-11 items-center">{t.services.clear}</Link>}
          </div>
          {shown.length > 0
            ? <ServiceList services={shown} />
            : isFiltered
              ? <EmptyState icon="search" title={t.services.none} text={t.services.noneText} action={<ButtonLink to="/services" variant="secondary">{t.services.clear}</ButtonLink>} />
              : <EmptyState icon="grid" title={t.services.empty} text={t.services.emptyText} />}
          <Pagination meta={data!.meta} onPage={(next) => change("page", String(next))} />
        </section>
      )}
    </div>
  );
}
