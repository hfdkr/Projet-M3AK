import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api, withQuery } from "@/lib/api";
import { keys } from "@/lib/query";
import type { AppNotification } from "@/types/api";

const REFRESH_MS = 60_000;
export const notificationKeys = (userId: string) => keys.user(userId, "notifications");

/** Asked again every minute while the page is visible, and when the person comes back to it. */
export const notificationsQuery = (userId: string, page: number) =>
  queryOptions({
    queryKey: [...notificationKeys(userId), page],
    queryFn: () => api.getPage<AppNotification>(withQuery("/notifications", { page })),
    staleTime: 15_000, refetchInterval: REFRESH_MS, placeholderData: keepPreviousData,
  });
