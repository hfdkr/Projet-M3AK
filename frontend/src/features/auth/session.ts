import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, use } from "react";
import { useNavigate } from "@/lib/navigation";
import { api } from "@/lib/api";
import { announceSessionChange, clearPrivateData, endSession, keys } from "@/lib/query";
import type { User } from "@/types/api";
import { useAction } from "@/lib/useAction";

type SessionAnswer = { user: User | null };

export const sessionQuery = () =>
  queryOptions({ queryKey: keys.session, queryFn: async () => (await api.get<SessionAnswer>("/auth/me")).user, staleTime: 60_000 });

/** `user` is undefined while unknown, then null for a visitor. */
export function useSession() {
  const query = useQuery(sessionQuery());
  return { ...query, user: query.data };
}

export const UserContext = createContext<User | null>(null);

/**
 * For pages behind RequireAuth, where there is always a user. It comes from RequireAuth and not
 * from the session itself: when a session ends, the page is replaced instead of failing.
 */
export function useUser(): User {
  const user = use(UserContext);
  if (!user) throw new Error("useUser needs RequireAuth");
  return user;
}

type Credentials = { email: string; password: string };

export function useSignIn(path: "/auth/login" | "/auth/register") {
  const client = useQueryClient();
  return useAction({
    mutationFn: (body: Credentials & { fullName?: string }) => api.post<{ user: User }>(path, body),
    onSuccess: ({ user }) => {
      // Someone else may have been signed in here a moment ago.
      clearPrivateData();
      client.setQueryData(keys.session, user);
      announceSessionChange();
    },
  });
}

export function useSignOut() {
  const navigate = useNavigate();
  return useAction({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: async () => {
      // Leave first: a private page without a session would send the person to the sign-in form.
      await navigate("/", { replace: true });
      endSession();
      announceSessionChange();
    },
  });
}

type ProfileChange = Partial<Pick<User, "fullName" | "phone" | "city">> & { isOnboarded?: true };

export function useUpdateProfile() {
  const client = useQueryClient();
  return useAction({
    mutationFn: (body: ProfileChange) => api.patch<{ user: User }>("/users/me", body),
    onSuccess: ({ user }) => client.setQueryData(keys.session, user),
  });
}

/** Only paths inside this site: `//evil.example` and full addresses are refused. */
export const safeReturnPath = (value: string | null) => (value && /^\/(?![/\\])/.test(value) ? value : null);
