import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { useUser } from "@/features/auth/session";
import { api, withQuery } from "@/lib/api";
import { keys } from "@/lib/query";
import type { AdminArticle, AdminCategory, AdminMessage, AdminOverview, AdminRequestDetail, AdminRequestSummary, AdminService, AdminUser, BlockedIp, MessageStatus, RequestStatus, SecurityEvent } from "@/types/api";

/** Under the administrator's own key, so it all goes away at sign-out. */
export const useAdminKey = () => {
  const { id } = useUser();
  return keys.user(id, "admin");
};
type Key = readonly unknown[];

const pageQuery = <T,>(key: Key, name: string, path: string, params: Record<string, string | number | undefined>) =>
  queryOptions({ queryKey: [...key, name, params], queryFn: () => api.getPage<T>(withQuery(path, params)), placeholderData: keepPreviousData });

export const adminRequestsQuery = (key: Key, params: { status?: RequestStatus; q?: string; page: number }) => pageQuery<AdminRequestSummary>(key, "requests", "/admin/requests", params);
export const adminServicesQuery = (key: Key, page: number) => pageQuery<AdminService>(key, "services", "/admin/services", { page });
export const adminUsersQuery = (key: Key, params: { q?: string; page: number }) => pageQuery<AdminUser>(key, "users", "/admin/users", params);
export const adminArticlesQuery = (key: Key, page: number) => pageQuery<AdminArticle>(key, "articles", "/admin/articles", { page });
export const adminMessagesQuery = (key: Key, params: { status?: MessageStatus; page: number }) => pageQuery<AdminMessage>(key, "messages", "/admin/messages", params);
export const adminOverviewQuery = (key: Key) => queryOptions({ queryKey: [...key, "overview"], queryFn: () => api.get<AdminOverview>("/admin/overview") });
export const blockedIpsQuery = (key: Key, page: number) => pageQuery<BlockedIp>(key, "blocked", "/admin/blocked-ips", { page });
export const securityEventsQuery = (key: Key, page: number) => pageQuery<SecurityEvent>(key, "events", "/admin/security-events", { page });
export const adminRequestQuery = (key: Key, id: string) =>
  queryOptions({ queryKey: [...key, "requests", id], queryFn: () => api.get<AdminRequestDetail>(`/admin/requests/${encodeURIComponent(id)}`) });
export const adminCategoriesQuery = (key: Key) => queryOptions({ queryKey: [...key, "categories"], queryFn: () => api.get<AdminCategory[]>("/admin/categories") });
