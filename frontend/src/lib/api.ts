import type { Page, PageMeta } from "@/types/api";

type FieldIssue = { field: string; message: string };

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly details: FieldIssue[] = [],
  ) {
    super(code);
  }
}

/** Nothing reached the server, or it is temporarily away: trying again can help. */
export const isTransient = (error: unknown) => error instanceof ApiError && (error.code === "NETWORK" || error.status === 503);

type Envelope<T> = { data: T; meta?: PageMeta };
const TIMEOUT_MS = 25_000;

async function send<T>(method: string, path: string, body?: unknown): Promise<Envelope<T>> {
  let response: Response;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      credentials: "same-origin",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(0, "NETWORK");
  }
  if (response.status === 204) return { data: undefined as T };
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) throw new ApiError(response.status, payload?.error?.code ?? "INTERNAL_ERROR", payload?.error?.details);
  return payload;
}

export const api = {
  get: async <T>(path: string) => (await send<T>("GET", path)).data,
  getPage: async <T>(path: string): Promise<Page<T>> => {
    const { data, meta } = await send<T[]>("GET", path);
    return { items: data, meta: meta! };
  },
  post: async <T = void>(path: string, body?: unknown) => (await send<T>("POST", path, body)).data,
  put: async <T>(path: string) => (await send<T>("PUT", path)).data,
  remove: async <T>(path: string) => (await send<T>("DELETE", path)).data,
  patch: async <T>(path: string, body: unknown) => (await send<T>("PATCH", path, body)).data,
};

/** Builds a query string, leaving out empty values. */
export function withQuery(path: string, params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") query.set(key, String(value));
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}
