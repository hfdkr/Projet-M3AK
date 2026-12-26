import AxeBuilder from "@axe-core/playwright";
import { createAdmin, expect, sendRequest, signIn, signUp, test } from "./fixtures.js";

const PUBLIC_PAGES = ["/", "/services", "/services/passport", "/login", "/signup", "/forgot-password", "/emergency", "/transport", "/assistant", "/help", "/unknown"];
const VIEWPORTS = [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const setUp = (page, { lang, theme }) =>
  page.addInitScript(([l, t]) => { localStorage.setItem("m3ak.language", l); localStorage.setItem("m3ak.theme", t); }, [lang, theme]);

async function settled(page, path) {
  await page.goto(path);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".skeleton")).toHaveCount(0);
}

async function check(page, path) {
  await settled(page, path);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude("iframe").analyze();
  expect.soft(violations.map(({ id, nodes }) => `${path} ${id}: ${nodes.slice(0, 3).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(" | ")}`)).toEqual([]);
}

async function checkWidths(page, path) {
  await settled(page, path);
  for (const [width, height] of VIEWPORTS) {
    await page.setViewportSize({ width, height });
    // Names what sticks out, not only by how much.
    const tooWide = await page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      if (scrollWidth <= clientWidth) return [];
      const sticksOut = (element) => { const { left, right, width: w } = element.getBoundingClientRect(); return w > 0 && (right > clientWidth + 1 || left < -1); };
      const all = [...document.querySelectorAll("body *")].filter((element) => !element.closest("svg") && sticksOut(element));
      return all.filter((element) => ![...element.children].some(sticksOut)).map((element) => `${element.tagName} ${element.className} "${element.textContent.slice(0, 30)}"`).slice(0, 4);
    });
    expect.soft(tooWide, `${path} at ${width}px`).toEqual([]);
  }
}

for (const [lang, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"], ["fr", "dark"]]) {
  test(`accessibility of public pages: ${lang}, ${theme}`, async ({ page }) => {
    test.setTimeout(60_000);
    await setUp(page, { lang, theme });
    for (const path of PUBLIC_PAGES) await check(page, path);
  });
}
for (const lang of ["fr", "ar"]) {
  test(`no sideways scrolling on public pages: ${lang}`, async ({ page }) => {
    test.setTimeout(60_000);
    await setUp(page, { lang, theme: "light" });
    for (const path of PUBLIC_PAGES) await checkWidths(page, path);
  });
}

test("citizen pages: accessibility and widths", async ({ page }) => {
  test.setTimeout(60_000);
  await signUp(page);
  await check(page, "/welcome");
  await sendRequest(page);
  const requestPath = new URL(page.url()).pathname;
  for (const path of ["/dashboard", "/requests", requestPath, "/profile", "/services/passport/request"]) {
    await check(page, path);
    await checkWidths(page, path);
  }
});

test("administration pages: accessibility and widths", async ({ page }) => {
  test.setTimeout(60_000);
  await signIn(page, createAdmin());
  for (const path of ["/admin", "/admin/services", "/admin/categories", "/admin/users", "/admin/security"]) {
    await check(page, path);
    await checkWidths(page, path);
  }
});

test("the page is usable with the keyboard alone", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible(); // The app has replaced the placeholder.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  const menu = page.getByRole("button", { name: /Language/ });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Français" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Français" })).toBeHidden();
  await expect(menu).toBeFocused();
});

test("animations load on the landing page only, and never with reduced motion", async ({ browser }) => {
  const scripts = async (path, reducedMotion) => {
    const page = await (await browser.newContext({ reducedMotion })).newPage();
    const names = [];
    page.on("response", (response) => names.push(response.url()));
    await page.goto(path);
    await page.waitForTimeout(1500);
    await page.context().close();
    return names.filter((name) => /scrollEffects/.test(name)).length;
  };
  expect(await scripts("/", "no-preference")).toBeGreaterThan(0);
  expect(await scripts("/", "reduce")).toBe(0);
  expect(await scripts("/services", "no-preference")).toBe(0);
});
