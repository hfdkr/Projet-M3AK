import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { keys, queryClient, shouldPersist } from "@/lib/query";
import { category, fail, ok, renderApp, service, stubApi, userOf } from "./render";

const visitor = { "GET /auth/me": ok({ user: null }) };
const amina = userOf("amina", "Amina Alaoui");
const emptyDashboard = ok({ recentRequests: [], counts: { total: 0, open: 0, actionRequired: 0, completed: 0 } });
const categories = ok([{ ...category, serviceCount: 6 }]);
const main = () => within(screen.getByRole("main"));

describe("routes", () => {
  it("sends a visitor to sign in, then back to the page they wanted", async () => {
    stubApi({ ...visitor, "POST /auth/login": ok({ user: amina }), "GET /requests/my": ok([], { page: 1, pageSize: 20, total: 0, pageCount: 1 }) });
    const router = renderApp("/requests");
    await userEvent.type(await screen.findByLabelText("Email"), "amina@example.ma");
    await userEvent.type(screen.getByLabelText("Password"), "a long password");
    await userEvent.click(main().getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("You have not sent any request yet")).toBeTruthy();
    expect(router.state.location.pathname).toBe("/en/requests");
  });

  it("does not follow a return address on another site", async () => {
    stubApi({ "GET /auth/me": ok({ user: amina }), "GET /dashboard": emptyDashboard, "GET /categories": categories });
    const router = renderApp("/login?next=//evil.example");
    await waitFor(() => expect(router.state.location.pathname).toBe("/en/dashboard"));
  });

  it("hides administration from citizens", async () => {
    stubApi({ "GET /auth/me": ok({ user: amina }) });
    renderApp("/admin");
    expect(await screen.findByText("You do not have access to this page.")).toBeTruthy();
  });

  it("keeps the address of an old link and adds the language", async () => {
    stubApi(visitor);
    const router = renderApp("");
    await router.navigate("/help?from=mail");
    await waitFor(() => expect(router.state.location.pathname + router.state.location.search).toBe("/en/help?from=mail"));
  });

  it("changes the texts, the direction and the address together", async () => {
    stubApi(visitor);
    const router = renderApp("/help");
    await screen.findByRole("heading", { level: 1, name: "Help" });
    await router.navigate("/ar/help");
    await waitFor(() => expect(document.documentElement.dir).toBe("rtl"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("المساعدة");
    await router.navigate("/en/help");
    await waitFor(() => expect(document.documentElement.dir).toBe("ltr"));
  });

  it("has a page for unknown addresses", async () => {
    stubApi(visitor);
    renderApp("/nothing/here");
    expect(await screen.findByText("This page does not exist")).toBeTruthy();
  });
});

describe("dashboard", () => {
  it("guides a new citizen instead of showing an empty table", async () => {
    stubApi({ "GET /auth/me": ok({ user: amina }), "GET /dashboard": emptyDashboard, "GET /categories": categories });
    renderApp("/dashboard");
    expect(await screen.findByText("Let's send your first request")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Choose a service" }).getAttribute("href")).toBe("/en/services");
  });

  it("shows topics while the requests are still loading", async () => {
    stubApi({ "GET /auth/me": ok({ user: amina }), "GET /dashboard": () => new Promise(() => {}), "GET /categories": categories });
    renderApp("/dashboard");
    expect(await screen.findByText("Civil registry")).toBeTruthy();
    expect(screen.getAllByText("Loading").length).toBeGreaterThan(0);
  });
});

describe("forms", () => {
  it("explains server-side field errors under the right field", async () => {
    stubApi({ ...visitor, "POST /auth/register": fail(400, "VALIDATION_ERROR", [{ field: "email", message: "x" }]) });
    renderApp("/signup");
    await userEvent.type(await screen.findByLabelText("Full name"), "Amina Alaoui");
    await userEvent.type(screen.getByLabelText("Email"), "a@b");
    await userEvent.type(screen.getByLabelText("Password"), "a long password");
    await userEvent.click(main().getByRole("button", { name: "Create account" }));
    const email = await screen.findByLabelText("Email");
    await waitFor(() => expect(email.getAttribute("aria-invalid")).toBe("true"));
    expect(document.getElementById(email.getAttribute("aria-describedby")!)?.textContent).toContain("valid email");
  });

  it("keeps the text after a network failure and resends with the same submission id", async () => {
    let attempts = 0;
    const calls = stubApi({
      "GET /auth/me": ok({ user: amina }),
      "GET /services/birth-certificate": ok(service),
      "POST /requests": () => {
        attempts += 1;
        return attempts === 1 ? new Error("offline") : ok({ id: "r1", reference: "M3-ABCDEFGH", status: "SUBMITTED", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", service, details: "d", contactPhone: "0612345678", city: "Agadir", canCancel: true, history: [] });
      },
      "GET /requests/r1": fail(503, "SERVICE_UNAVAILABLE"),
    });
    renderApp("/services/birth-certificate/request");
    const details = (await screen.findByLabelText(/What do you need/)) as HTMLTextAreaElement;
    await userEvent.type(details, "Two copies for a school file");
    await userEvent.type(screen.getByLabelText(/Phone number/), "0612345678");
    await userEvent.type(screen.getByLabelText(/City/), "Agadir");
    await userEvent.click(screen.getByRole("button", { name: "Send the request" }));
    expect(await screen.findByText(/Your text is still here/)).toBeTruthy();
    expect(details.value).toBe("Two copies for a school file");
    await userEvent.click(screen.getByRole("button", { name: "Send the request" }));
    expect(await screen.findByText("Your request has been sent")).toBeTruthy();
    const sent = calls.filter(({ key }) => key === "POST /requests").map(({ body }) => (body as { submissionId: string }).submissionId);
    expect(sent).toHaveLength(2);
    expect(sent[0]).toBe(sent[1]);
  });
});

describe("cache isolation", () => {
  it("keeps only the public catalogue between visits", () => {
    const persisted = (queryKey: readonly unknown[]) => {
      queryClient.setQueryData(queryKey, { any: 1 });
      return shouldPersist(queryClient.getQueryCache().find({ queryKey })!);
    };
    expect(persisted(keys.public("categories"))).toBe(true);
    expect(persisted(keys.session)).toBe(false);
    expect(persisted(keys.user("amina", "requests"))).toBe(false);
  });

  it("signing out removes private data and keeps the catalogue", async () => {
    stubApi({ "GET /auth/me": ok({ user: amina }), "GET /dashboard": emptyDashboard, "GET /categories": categories, "POST /auth/logout": { status: 204 } });
    renderApp("/dashboard");
    await screen.findByText("Hello, Amina");
    await userEvent.click(screen.getByRole("button", { name: /Account menu/ }));
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() => expect(queryClient.getQueryData(keys.session)).toBeNull());
    expect(queryClient.getQueryCache().findAll({ queryKey: ["user"] })).toHaveLength(0);
    expect(queryClient.getQueryData(keys.public("categories"))).toBeTruthy();
  });

  it("an ended session clears private data at the next refused call", async () => {
    stubApi({ "GET /auth/me": ok({ user: amina }), "GET /dashboard": fail(401, "UNAUTHENTICATED"), "GET /categories": categories });
    const router = renderApp("/dashboard");
    await waitFor(() => expect(router.state.location.pathname).toBe("/en/login"));
    expect(queryClient.getQueryCache().findAll({ queryKey: ["user"] })).toHaveLength(0);
  });
});
