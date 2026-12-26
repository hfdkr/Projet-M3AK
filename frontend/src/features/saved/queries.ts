import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/auth/session";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { useAction } from "@/lib/useAction";
import type { SavedService } from "@/types/api";

export const savedQuery = (userId: string) =>
  queryOptions({ queryKey: keys.user(userId, "saved"), queryFn: () => api.get<SavedService[]>("/saved"), staleTime: 60_000 });

export function useSaved(serviceId: string) {
  const { user } = useSession();
  const client = useQueryClient();
  const { data } = useQuery({ ...savedQuery(user?.id ?? ""), enabled: Boolean(user) });
  const isSaved = Boolean(data?.some(({ id }) => id === serviceId));
  const toggle = useAction({
    mutationFn: () => (isSaved ? api.remove(`/saved/${serviceId}`) : api.put(`/saved/${serviceId}`)),
    onSuccess: () => client.invalidateQueries({ queryKey: savedQuery(user!.id).queryKey }),
  });
  return { user, isSaved, isReady: !user || Boolean(data), toggle };
}
