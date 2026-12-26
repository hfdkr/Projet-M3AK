import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api, withQuery } from "@/lib/api";
import { PUBLIC_QUERY, keys, queryClient } from "@/lib/query";
import type { Category, Page, PopularService, ServiceDetail, ServiceSummary } from "@/types/api";

export const categoriesQuery = () =>
  queryOptions({ queryKey: keys.public("categories"), queryFn: () => api.get<Category[]>("/categories"), ...PUBLIC_QUERY });

/** Large enough for the whole catalogue in one answer, which then also works offline. */
const FULL_LIST = 100;

type Filters = { category?: string; q?: string; online?: boolean; verified?: boolean; page: number };

const servicesKey = ({ category, q, online = false, verified = false, page }: Filters) => keys.public("services", { category, q, online, verified, page });

/** A topic or a filter, taken from the full list when that list is complete: instant, and works offline. */
function fromFullList({ category, q, online, verified, page }: Filters): { data: Page<ServiceSummary>; updatedAt: number } | undefined {
  if (!(category || online || verified) || q || page !== 1) return undefined;
  const full = queryClient.getQueryState<Page<ServiceSummary>>(servicesKey({ page: 1 }));
  if (!full?.data || full.data.meta.pageCount > 1) return undefined;
  const items = full.data.items.filter((service) =>
    (!category || service.category.slug === category) && (!online || service.isRequestable) && (!verified || service.trust === "VERIFIED"));
  return { data: { items, meta: { ...full.data.meta, total: items.length } }, updatedAt: full.dataUpdatedAt };
}

export const servicesQuery = (filters: Filters) =>
  queryOptions({
    queryKey: servicesKey(filters),
    initialData: () => fromFullList(filters)?.data,
    initialDataUpdatedAt: () => fromFullList(filters)?.updatedAt,
    queryFn: () => api.getPage<ServiceSummary>(withQuery("/services", { category: filters.category, q: filters.q, online: filters.online ? 1 : undefined, verified: filters.verified ? 1 : undefined, page: filters.page, pageSize: FULL_LIST })),
    ...PUBLIC_QUERY,
    // Search answers are plentiful and rarely reused: keep them for a minute only.
    ...(filters.q && { gcTime: 60_000 }),
    placeholderData: keepPreviousData,
  });

export const serviceQuery = (slug: string) =>
  queryOptions({ queryKey: keys.public("service", slug), queryFn: () => api.get<ServiceDetail>(`/services/${encodeURIComponent(slug)}`), ...PUBLIC_QUERY });

export const allServicesQuery = () => servicesQuery({ page: 1 });

/** Counted by M3ak itself over the last 30 days; empty until people start using the site. */
export const popularQuery = () =>
  queryOptions({ queryKey: keys.public("popular"), queryFn: () => api.get<PopularService[]>("/services/popular"), ...PUBLIC_QUERY });
