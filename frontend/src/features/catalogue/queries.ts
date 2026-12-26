import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api, withQuery } from "@/lib/api";
import { PUBLIC_QUERY, keys, queryClient } from "@/lib/query";
import type { Category, Page, ServiceDetail, ServiceSummary } from "@/types/api";

export const categoriesQuery = () =>
  queryOptions({ queryKey: keys.public("categories"), queryFn: () => api.get<Category[]>("/categories"), ...PUBLIC_QUERY });

type Filters = { category?: string; q?: string; page: number };

const servicesKey = ({ category, q, page }: Filters) => keys.public("services", { category, q, page });

/** One topic, taken from the full list when that list is complete: instant, and works offline. */
function topicFromFullList({ category, q, page }: Filters): { data: Page<ServiceSummary>; updatedAt: number } | undefined {
  if (!category || q || page !== 1) return undefined;
  const full = queryClient.getQueryState<Page<ServiceSummary>>(servicesKey({ page: 1 }));
  if (!full?.data || full.data.meta.pageCount > 1) return undefined;
  const items = full.data.items.filter((service) => service.category.slug === category);
  return { data: { items, meta: { ...full.data.meta, total: items.length } }, updatedAt: full.dataUpdatedAt };
}

export const servicesQuery = (filters: Filters) =>
  queryOptions({
    queryKey: servicesKey(filters),
    initialData: () => topicFromFullList(filters)?.data,
    initialDataUpdatedAt: () => topicFromFullList(filters)?.updatedAt,
    queryFn: () => api.getPage<ServiceSummary>(withQuery("/services", { ...filters, pageSize: 50 })),
    ...PUBLIC_QUERY,
    // Search answers are plentiful and rarely reused: keep them for a minute only.
    ...(filters.q && { gcTime: 60_000 }),
    placeholderData: keepPreviousData,
  });

export const serviceQuery = (slug: string) =>
  queryOptions({ queryKey: keys.public("service", slug), queryFn: () => api.get<ServiceDetail>(`/services/${encodeURIComponent(slug)}`), ...PUBLIC_QUERY });
