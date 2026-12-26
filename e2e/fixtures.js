import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, test as base } from "@playwright/test";

export { expect };
export const PASSWORD = "a long test password";
export const uniqueEmail = (name) => `${name}-${crypto.randomUUID().slice(0, 8)}@example.ma`;

/** Fails a test if the page logs an error or an uncaught exception. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      // The browser itself logs refused HTTP calls; tests provoke some on purpose.
      if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) problems.push(message.text());
    });
    await use(page);
    expect(problems).toEqual([]);
  },
});

export async function signUp(page, name = "Amina Alaoui") {
  const email = uniqueEmail("citizen");
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("main").getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/welcome/);
  return email;
}

export async function signIn(page, email) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

export async function sendRequest(page, slug = "birth-certificate") {
  await page.goto(`/services/${slug}/request`);
  await page.getByLabel(/What do you need/).fill("Two full copies for a school file.");
  await page.getByLabel(/Phone number/).fill("0612345678");
  await page.getByLabel(/City/).fill("Agadir");
  await page.getByRole("button", { name: "Send the request" }).click();
  await expect(page.getByText("Your request has been sent")).toBeVisible();
  return (await page.getByText(/^M3-[2-9A-Z]{8}$/).textContent()).trim();
}

/** Uses the same script an operator would. */
export function createAdmin() {
  const email = uniqueEmail("admin");
  const { status, stderr } = spawnSync(process.execPath, ["scripts/create-admin.js", email, "Admin Test"], {
    cwd: fileURLToPath(new URL("../backend", import.meta.url)),
    env: { ...process.env, NODE_ENV: "test", M3AK_ADMIN_PASSWORD: PASSWORD },
    encoding: "utf8",
  });
  if (status !== 0) throw new Error(stderr);
  return email;
}
