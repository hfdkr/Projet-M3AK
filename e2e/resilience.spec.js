import { expect, signUp, test } from "./fixtures.js";

const skeletons = (page) => page.getByRole("main").locator(".skeleton");

test("a first visit shows skeletons at once, then the services", async ({ page }) => {
  await page.route("**/api/v1/services?*", async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); });
  await page.goto("/services");
  await expect(skeletons(page).first()).toBeVisible({ timeout: 1200 });
  await expect(page.getByRole("link", { name: /Birth certificate/ })).toBeVisible();
  await expect(skeletons(page)).toHaveCount(0);
});

test("a returning visitor sees the catalogue before the network answers, then the update", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("link", { name: /Birth certificate/ })).toBeVisible();
  await page.waitForTimeout(1500); // The cache is written at most once per second.
  await page.clock.install({ time: Date.now() + 10 * 60_000 }); // Past staleTime, so a refresh starts.
  await page.route("**/api/v1/services?*", async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    await route.fulfill({ response, body: body.replaceAll("Birth certificate", "Birth record") });
  });
  await page.goto("/services");
  await expect(page.getByRole("link", { name: /Birth certificate/ })).toBeVisible({ timeout: 2000 });
  await expect(page.getByRole("link", { name: /Birth record/ })).toBeVisible();
});

test("a failed load offers a retry that works", async ({ page }) => {
  await page.route("**/api/v1/services/passport", (route) => route.fulfill({ status: 500, json: { success: false, error: { code: "INTERNAL_ERROR" } } }));
  await page.goto("/services/passport");
  await expect(page.getByRole("alert")).toContainText("Something went wrong");
  await page.unroute("**/api/v1/services/passport");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "Biometric passport" })).toBeVisible();
});

test("a double click sends one request", async ({ page }) => {
  await signUp(page);
  let posts = 0;
  page.on("request", (request) => { if (request.method() === "POST" && request.url().endsWith("/requests")) posts += 1; });
  await page.goto("/services/passport/request");
  await page.getByLabel(/What do you need/).fill("Renewal before a trip.");
  await page.getByLabel(/Phone number/).fill("0612345678");
  await page.getByLabel(/City/).fill("Rabat");
  await page.getByRole("button", { name: "Send the request" }).dblclick();
  await expect(page.getByText("Your request has been sent")).toBeVisible();
  expect(posts).toBe(1);
});

test("emergency numbers work offline, in Arabic too, and no API answer is in the offline cache", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.goto("/emergency");
  await expect(page.getByRole("link", { name: /Call 19/ })).toBeVisible();
  await expect(page.getByText(/You are offline/)).toBeVisible();
  await page.getByRole("button", { name: /Language/ }).click();
  await page.getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const cached = await page.evaluate(async () => {
    const names = await caches.keys();
    return (await Promise.all(names.map(async (name) => (await (await caches.open(name)).keys()).map(({ url }) => url)))).flat();
  });
  expect(cached.filter((url) => url.includes("/api/"))).toEqual([]);
});

test("old addresses lead to the new pages", async ({ page }) => {
  await page.goto("/pages/app/housing.html");
  await expect(page).toHaveURL(/\/en\/services\?category=housing/);
  await page.goto("/pages/auth/login.html");
  await expect(page).toHaveURL(/\/en\/login$/);
});
