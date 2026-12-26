import { PASSWORD, createAdmin, expect, sendRequest, signIn, signUp, test } from "./fixtures.js";

test("a new citizen is welcomed, sends a request and follows it", async ({ page }) => {
  await signUp(page);
  await expect(page.getByRole("heading", { name: "Welcome, Amina" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Civil registry/ })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "How a request works" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/Phone number/).fill("0612 34 56 78");
  await page.getByLabel(/City/).fill("Agadir");
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("heading", { name: "Let's send your first request" })).toBeVisible();

  await page.getByRole("link", { name: "Choose a service" }).click();
  await page.getByLabel("Search services").fill("birth");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /Birth certificate/ }).click();
  await expect(page.getByRole("heading", { name: "What to prepare" })).toBeVisible();
  await page.getByRole("link", { name: "Start a request" }).click();
  await expect(page.getByLabel(/City/)).toHaveValue("Agadir");
  await page.getByLabel(/What do you need/).fill("Two full copies for a school file.");
  await page.getByRole("button", { name: "Send the request" }).click();
  await expect(page.getByText("Your request has been sent")).toBeVisible();

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Birth certificate" })).toBeVisible();
  await page.getByRole("link", { name: "Open the request" }).click();
  await page.getByRole("button", { name: "Cancel this request" }).click();
  await page.getByRole("button", { name: "Yes, cancel it" }).click();
  await expect(page.getByText("You cancelled this request.")).toBeVisible();
});

test("an administrator answers and the citizen sees it", async ({ page, browser }) => {
  await signUp(page);
  const reference = await sendRequest(page);
  const requestUrl = page.url();

  const adminPage = await (await browser.newContext()).newPage();
  await signIn(adminPage, createAdmin());
  await expect(adminPage).toHaveURL(/\/en\/admin$/);
  await expect(adminPage.getByRole("link", { name: /Requests to open/ })).toBeVisible();
  await adminPage.getByRole("navigation", { name: "Administration sections" }).getByRole("link", { name: "Requests" }).click();
  await adminPage.getByLabel("Search", { exact: true }).fill(reference);
  await adminPage.getByRole("button", { name: "Search" }).click();
  await adminPage.getByRole("link", { name: reference }).click();
  await adminPage.getByLabel("New status").selectOption("ACTION_REQUIRED");
  await adminPage.getByRole("button", { name: "Update" }).click();
  await expect(adminPage.getByRole("alert")).toContainText("Write a message");
  await adminPage.getByLabel("New status").selectOption("ACTION_REQUIRED");
  await adminPage.getByLabel("Message to the citizen").fill("Please give the year of the record.");
  await adminPage.getByRole("button", { name: "Update" }).click();
  await expect(adminPage.getByText("Please give the year of the record.")).toBeVisible();
  await adminPage.context().close();

  await page.goto("/dashboard");
  await expect(page.getByText(/Something is missing/)).toBeVisible();
  await page.getByRole("link", { name: "Notifications, 1 unread", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Notifications", level: 1 })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: /Birth certificate/ }).click();
  await expect(page.getByText("Please give the year of the record.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Notifications", exact: true })).toBeVisible();
  await page.goto(requestUrl);
  await expect(page.getByText("Please give the year of the record.")).toBeVisible();
});

test("an administrator edits a service and visitors see the change", async ({ page }) => {
  await signIn(page, createAdmin());
  await page.goto("/admin/services");
  const wanted = page.getByRole("button", { name: "Edit: Vehicle registration" });
  while (!(await wanted.isVisible())) {
    const [next] = [page.getByRole("button", { name: "Next" })];
    await Promise.all([page.waitForResponse((response) => response.url().includes("/admin/services")), next.click()]);
    await page.waitForTimeout(200);
  }
  await page.getByRole("button", { name: "Edit: Vehicle registration" }).click();
  const summary = `Register a vehicle. Updated ${crypto.randomUUID().slice(0, 6)}`;
  await page.getByLabel("Summary (English)").fill(summary);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("button", { name: "New service" })).toBeVisible();
  await page.goto("/services/vehicle-registration");
  await expect(page.getByText(summary)).toBeVisible();
});

test("two people on one browser never see each other's data", async ({ page }) => {
  await signUp(page, "Amina Alaoui");
  const reference = await sendRequest(page);
  const requestPath = new URL(page.url()).pathname;
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/en$/);

  await signUp(page, "Youssef Bennani");
  await page.goto("/requests");
  await expect(page.getByText("You have not sent any request yet")).toBeVisible();
  await page.goto(requestPath);
  await expect(page.getByText("Request not found")).toBeVisible();
  await expect(page.getByText(reference)).toHaveCount(0);

  const stored = await page.evaluate(async () => {
    const read = (db, store) => new Promise((resolve) => { const all = db.transaction(store).objectStore(store).getAll(); all.onsuccess = () => resolve(all.result); });
    const open = (name) => new Promise((resolve) => { const request = indexedDB.open(name); request.onsuccess = () => resolve(request.result); });
    const parts = [JSON.stringify({ ...localStorage })];
    for (const { name } of await indexedDB.databases()) { const db = await open(name); for (const store of db.objectStoreNames) parts.push(JSON.stringify(await read(db, store))); }
    return parts.join();
  });
  expect(stored).not.toMatch(/Amina|Youssef|M3-|@example/);
});

test("signing out in one tab signs out the others", async ({ context, page }) => {
  await signUp(page);
  await page.goto("/profile");
  const other = await context.newPage();
  await other.goto("/dashboard");
  await expect(other.getByRole("heading", { name: "Hello, Amina" })).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: "Sign out" }).click();
  await expect(other).toHaveURL(/\/login/);
});

test("the password can be changed", async ({ page }) => {
  const email = await signUp(page);
  await page.goto("/profile");
  await page.getByLabel("Current password").fill(PASSWORD);
  await page.getByLabel("New password").fill("a second long password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText(/Password changed/)).toBeVisible();
  await page.context().clearCookies();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toContainText("not correct");
});

test("the assistant answers and forgets", async ({ page }) => {
  await page.goto("/assistant");
  await page.getByRole("button", { name: "How do I follow my request?" }).click();
  await expect(page.getByText(/Open My requests to read/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Open My requests to read/)).toHaveCount(0);
});
