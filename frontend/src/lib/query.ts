import { MutationCache, QueryCache, QueryClient, onlineManager, type Query } from "@tanstack/react-query";
import type { PersistedClient, Persister } from "@tanstack/react-query-persist-client";
import { del, get, set } from "idb-keyval";
import { clearRecent } from "@/features/catalogue/recentServices";
import { ApiError, isTransient } from "./api";

// The library assumes a connection until an event says otherwise: a page opened offline gets none.
onlineManager.setOnline(navigator.onLine);

const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;
const MAX_RETRIES = 2;

/**
 * Keys start with the scope of the data:
 *   ["public", …]          the catalogue, identical for everyone, kept in IndexedDB
 *   ["session"]            who is signed in, memory only
 *   ["user", userId, …]    private, memory only, dropped when the session ends
 */
export const keys = {
  session: ["session"] as const,
  public: (...parts: unknown[]) => ["public", ...parts],
  user: (userId: string, ...parts: unknown[]) => ["user", userId, ...parts],
};

/** The catalogue changes rarely: shown at once, refreshed in the background after five minutes. */
export const PUBLIC_QUERY = { staleTime: 5 * MINUTE, gcTime: DAY };

const onError = (error: Error) => {
  if (error instanceof ApiError && error.code === "UNAUTHENTICATED") endSession();
};

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError }),
  mutationCache: new MutationCache({ onError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * MINUTE,
      // Reads only, and only when a retry can help. A 4xx would fail the same way again.
      retry: (count, error) => isTransient(error) && count < MAX_RETRIES,
    },
    mutations: { retry: false, networkMode: "always" },
  },
});

/** Forgets everything private. The public catalogue stays. */
export function clearPrivateData() {
  clearRecent();
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] === "user" });
}

export function endSession() {
  queryClient.setQueryData(keys.session, null);
  clearPrivateData();
}

// Another tab signed in or out: this one must stop showing the previous person's data.
const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("m3ak.session");
export const announceSessionChange = () => channel?.postMessage("changed");
channel?.addEventListener("message", () => {
  clearPrivateData();
  void queryClient.resetQueries({ queryKey: keys.session });
});

const STORE_KEY = "m3ak.catalogue";
const ignore = () => undefined; // Private browsing or a full disk: the app works without this cache.

export const persister: Persister = {
  persistClient: (client) => set(STORE_KEY, client).catch(ignore),
  restoreClient: () => get<PersistedClient>(STORE_KEY).catch(ignore),
  removeClient: () => del(STORE_KEY).catch(ignore),
};
export const shouldPersist = (query: Query) => query.queryKey[0] === "public" && query.state.status === "success";
