import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { vi } from "vitest";
import { routes } from "@/app/router";
import { ToastProvider } from "@/components/ui/Toast";
import { en } from "@/i18n/en";
import { I18nProvider } from "@/i18n/i18n";
import { queryClient } from "@/lib/query";

export type Reply = { status?: number; body?: unknown } | Error;
type Handler = Reply | ((init: RequestInit) => Reply | Promise<Reply>);

const l = (text: string) => ({ en: text, fr: `${text} fr`, ar: `${text} ar` });
export const category = { id: "c1", slug: "civil-registry", name: l("Civil registry"), description: l("Certificates"), icon: "registry" };
export const service = {
  id: "11111111-1111-4111-8111-111111111111", slug: "birth-certificate", name: l("Birth certificate"), summary: l("Ask for a copy"), isRequestable: true, category,
  requirements: { en: ["Identity card"], fr: [], ar: [] }, steps: { en: ["Send it"], fr: [], ar: [] }, officialUrl: null,
};
export const userOf = (id: string, fullName: string) => ({ id, fullName, email: `${id}@example.ma`, phone: null, city: null, role: "CITIZEN", isOnboarded: true, createdAt: "2026-01-01T00:00:00Z" });
export const ok = (data: unknown, meta?: unknown): Reply => ({ body: { success: true, data, meta } });
export const fail = (status: number, code: string, details?: unknown): Reply => ({ status, body: { success: false, error: { code, message: code, details } } });

/** Answers fetch by "METHOD /path" (without the query). Anything unexpected fails the test. */
export function stubApi(handlers: Record<string, Handler>) {
  const calls: { key: string; body: unknown }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const key = `${init.method} ${url.replace("/api/v1", "").split("?")[0]}`;
    calls.push({ key, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const handler = handlers[key];
    if (!handler) throw new Error(`Unexpected call: ${key}`);
    const reply = typeof handler === "function" ? await handler(init) : handler;
    if (reply instanceof Error) throw reply;
    return new Response(reply.status === 204 ? null : JSON.stringify(reply.body), { status: reply.status ?? 200 });
  });
  return calls;
}

export function renderApp(path: string) {
  queryClient.clear();
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <QueryClientProvider client={queryClient}>
      <I18nProvider lang="en" dictionary={en}><ToastProvider><RouterProvider router={router} /></ToastProvider></I18nProvider>
    </QueryClientProvider>,
  );
  return router;
}
