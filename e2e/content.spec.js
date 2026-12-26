import { createAdmin, expect, signIn, signUp, test } from "./fixtures.js";

test("suggestions appear while typing and follow the keyboard", async ({ page }) => {
  await page.goto("/fr");
  const search = page.getByRole("combobox", { name: "Que voulez-vous faire ?" });
  await search.fill("passeport");
  await expect(page.getByRole("option").first()).toContainText("Passeport");
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/fr\/services\/passport/);
});

test("filters stay in the address", async ({ page }) => {
  await page.goto("/en/services");
  await page.getByLabel("Checked only").check();
  await expect(page).toHaveURL(/verified=1/);
  await expect(page.getByText("21 services", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Checked only")).toBeChecked();
  await expect(page.getByText("21 services", { exact: true })).toBeVisible();
});

test("a service can be saved, found again and removed", async ({ page }) => {
  await signUp(page);
  await page.goto("/services/passport");
  await page.getByRole("button", { name: "Save: Biometric passport" }).click();
  await expect(page.getByRole("button", { name: /Remove from saved/ })).toBeVisible();
  await page.goto("/saved");
  await page.getByRole("main").getByRole("link", { name: /Biometric passport/ }).click();
  await page.getByRole("button", { name: /Remove from saved/ }).click();
  await expect(page.getByRole("button", { name: "Save: Biometric passport" })).toBeVisible();
  await page.goto("/saved");
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
});

test("a visitor writes to the team and an administrator reads it", async ({ page }) => {
  const text = `The opening hours look old. ${crypto.randomUUID().slice(0, 6)}`;
  await page.goto("/contact");
  await page.getByLabel("Full name").fill("Sara Idrissi");
  await page.getByLabel("Email").fill("sara@example.ma");
  await page.getByLabel("About").selectOption("content");
  await page.getByLabel("Your message").fill(text);
  await page.getByRole("button", { name: "Send the message" }).click();
  const reference = await page.getByRole("status").locator("bdi").or(page.getByText("Keep this reference:").locator("bdi")).first().textContent();
  await signIn(page, createAdmin());
  await page.goto("/admin/messages");
  await expect(page.getByText(text)).toBeVisible();
  await page.getByLabel(`Status, ${reference}`).selectOption("CLOSED");
  await expect(page.getByText("Saved", { exact: true }).first()).toBeVisible();
});

test("an administrator publishes an article, then suspends and restores a citizen", async ({ page, browser }) => {
  const citizen = await (await browser.newContext()).newPage();
  const email = await signUp(citizen, "Omar Tazi");
  await signIn(page, createAdmin());
  await page.goto("/admin/articles");
  await page.getByRole("button", { name: "New guide or offer" }).click();
  const slug = `test-${crypto.randomUUID().slice(0, 8)}`;
  await page.getByLabel("Address (letters, digits, hyphens)").fill(slug);
  for (const field of ["Name", "Summary", "Text, one paragraph or step per line"]) for (const lang of ["العربية", "Français", "English"]) await page.getByLabel(`${field} (${lang})`).fill(`${field} text`);
  await page.getByLabel("Published").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("button", { name: "New guide or offer" })).toBeVisible();
  await page.goto(`/guides/${slug}`);
  await expect(page.getByRole("heading", { level: 1, name: "Name text" })).toBeVisible();

  await page.goto(`/admin/users?q=${encodeURIComponent(email)}`);
  await page.getByRole("button", { name: "Suspend: Omar Tazi" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Suspend" }).click();
  await expect(page.getByRole("button", { name: "Restore: Omar Tazi" })).toBeVisible();
  await citizen.goto("/dashboard");
  await expect(citizen).toHaveURL(/\/login/);
  await page.getByRole("button", { name: "Restore: Omar Tazi" }).click();
  await expect(page.getByRole("button", { name: "Suspend: Omar Tazi" })).toBeVisible();
  await signIn(citizen, email);
  await citizen.context().close();
});

test("changing language keeps the page and what was typed", async ({ page }) => {
  await page.goto("/en/contact");
  await page.getByLabel("Your message").fill("Half a message");
  await page.getByRole("button", { name: /Language/ }).click();
  await page.getByRole("button", { name: "العربية" }).click();
  await expect(page).toHaveURL(/\/ar\/contact$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByLabel("رسالتك")).toHaveValue("Half a message");
  await page.goto("/services");
  await expect(page).toHaveURL(/\/ar\/services$/);
});

test("nearby places come from the map service, and a failure offers another way", async ({ page }) => {
  await page.route("https://tile.openstreetmap.org/**", (route) => route.fulfill({ status: 200, contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64") }));
  await page.route("https://overpass-api.de/**", (route) => route.fulfill({ json: { elements: [{ type: "node", id: 7, lat: 30.421, lon: -9.598, tags: { name: "Pharmacie Test", phone: "0528 00 00 00" } }] } }));
  await page.goto("/nearby?city=agadir");
  await expect(page.getByRole("button", { name: /Pharmacie Test/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "0528 00 00 00" })).toHaveAttribute("href", "tel:0528000000");
  await expect(page.locator(".leaflet-container")).toBeVisible();
  await page.unroute("https://overpass-api.de/**");
  await page.route("https://overpass-api.de/**", (route) => route.fulfill({ status: 504 }));
  await page.getByLabel("What are you looking for?").selectOption("hospital");
  await expect(page.getByText("The map service does not answer")).toBeVisible();
  await expect(page.getByRole("link", { name: "Google Maps" })).toBeVisible();
});

test("the emergency card is never sent nor stored", async ({ page }) => {
  await page.goto("/emergency");
  const sent = [];
  page.on("request", (request) => sent.push(request.postData() ?? ""));
  await page.getByLabel("Allergies").fill("Penicillin");
  await expect(page.locator(".print-card")).toContainText("Penicillin");
  expect(sent.join()).not.toContain("Penicillin");
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain("Penicillin");
  await page.reload();
  await expect(page.getByLabel("Allergies")).toHaveValue("");
});

test("services and guides open without a network after one visit", async ({ page, context }) => {
  await page.goto("/en/services/passport");
  await expect(page.getByRole("heading", { name: "Biometric passport" })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Biometric passport" })).toBeVisible();
  await page.goto("/en/services");
  await expect(page.getByText("73 services", { exact: true })).toBeVisible();
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  await page.goto("/en/services/passport");
  await expect(page.getByRole("heading", { name: "What to prepare" })).toBeVisible();
  await page.goto("/en/services");
  await expect(page.getByText("73 services", { exact: true })).toBeVisible();
});

test("the site can be installed", async ({ page, request }) => {
  await page.goto("/en");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const { src } of manifest.icons) expect((await request.get(src)).headers()["content-type"]).toBe("image/png");
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(3);
});
