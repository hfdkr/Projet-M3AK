import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api, withQuery } from "@/lib/api";
import { keys } from "@/lib/query";
import type { Dashboard, RequestDetail, RequestStatus, RequestSummary } from "@/types/api";

export const requestKeys = (userId: string) => keys.user(userId, "requests");

export const dashboardQuery = (userId: string) =>
  queryOptions({ queryKey: [...requestKeys(userId), "dashboard"], queryFn: () => api.get<Dashboard>("/dashboard"), staleTime: 15_000 });

export const requestsQuery = (userId: string, filters: { status?: RequestStatus; page: number }) =>
  queryOptions({
    queryKey: [...requestKeys(userId), "list", filters],
    queryFn: () => api.getPage<RequestSummary>(withQuery("/requests/my", filters)),
    staleTime: 15_000,
    placeholderData: keepPreviousData,
  });

export const requestQuery = (userId: string, id: string) =>
  queryOptions({ queryKey: [...requestKeys(userId), "detail", id], queryFn: () => api.get<RequestDetail>(`/requests/${encodeURIComponent(id)}`), staleTime: 15_000 });
