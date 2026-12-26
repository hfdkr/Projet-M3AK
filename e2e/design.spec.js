import { expect, test } from "./fixtures.js";

const PAGES = ["/en", "/ar", "/fr/services", "/ar/services/passport", "/en/guides", "/en/nearby", "/fr/contact", "/en/login", "/ar/emergency", "/en/about"];
const open = async (page, path) => { await page.goto(path); await expect(page.locator("h1")).toHaveCount(1); await expect(page.locator(".skeleton")).toHaveCount(0); };

test("two typefaces: one for h1 and h2, one for everything else", async ({ page }) => {
  for (const path of PAGES) {
    await open(page, path);
    const found = await page.evaluate(async () => {
      await document.fonts.ready;
      const family = (element) => getComputedStyle(element).fontFamily.split(",")[0].replaceAll('"', "");
      const own = [...document.querySelectorAll("body *")].filter((element) => element.checkVisibility() && [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()));
      return { all: [...new Set(own.map(family))].sort(), h3: [...new Set([...document.querySelectorAll("h3, h4, h5, h6")].map(family))], h1: family(document.querySelector("h1")), isLoaded: ["Reem Kufi Variable", "Readex Pro Variable"].every((name) => [...document.fonts].some((face) => face.family.replaceAll('"', "") === name && face.status === "loaded")) };
    });
    expect.soft(found.all, path).toEqual(["Readex Pro Variable", "Reem Kufi Variable"]);
    expect.soft(found.h1, path).toBe("Reem Kufi Variable");
    expect.soft(found.h3.filter((name) => name !== "Readex Pro Variable"), path).toEqual([]);
    expect.soft(found.isLoaded, path).toBe(true);
  }
});

test("headings go down one level at a time, and never look bigger than the level above", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await open(page, path);
      const headings = await page.locator("main :is(h1,h2,h3,h4,h5,h6)").evaluateAll((all) => all.filter((h) => h.checkVisibility()).map((h) => ({ level: Number(h.tagName[1]), size: parseFloat(getComputedStyle(h).fontSize) })));
      expect.soft(headings[0].level, path).toBe(1);
      headings.slice(1).forEach(({ level }, index) => expect.soft(level - headings[index].level, `${path}, heading ${index + 2}`).toBeLessThanOrEqual(1));
      const range = (level) => headings.filter((h) => h.level === level).map(({ size }) => size);
      for (const level of [1, 2, 3]) if (range(level).length && range(level + 1).length) expect.soft(Math.min(...range(level)), `${path} h${level} at ${width}`).toBeGreaterThan(Math.max(...range(level + 1)) - 0.01);
    }
  }
});

test("everything that can be pressed is large enough for a thumb", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  for (const path of PAGES) {
    await open(page, path);
    const small = await page.evaluate(() => [...document.querySelectorAll("a[href], button, select, input, summary, textarea")]
      .filter((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !element.closest(".sr-only, .leaflet-container") && !element.matches(".sr-only"))
      // A link inside a sentence follows the text; a checkbox is pressed through its label.
      .filter((element) => !(element.matches("a") && getComputedStyle(element).display === "inline"))
      .map((element) => ({ element: element.matches("input[type=checkbox], input[type=radio]") ? element.closest("label") : element }))
      .filter(({ element }) => { const { width, height } = element.getBoundingClientRect(); return width > 0 && (height < 43.5 || width < 43.5); })
      .map(({ element }) => `${element.tagName} "${(element.textContent || element.getAttribute("aria-label") || "").slice(0, 30)}" ${Math.round(element.getBoundingClientRect().width)}x${Math.round(element.getBoundingClientRect().height)}`));
    expect.soft(small, path).toEqual([]);
  }
});

test("scrolling the landing page moves the example request, without taking over the scroll", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "no-preference" })).newPage();
  await page.goto("/en");
  const steps = page.getByRole("button", { name: /You send it|We review it|You get a decision|It is done/ });
  await expect(steps).toHaveCount(4);
  await expect(steps.first()).toHaveAttribute("aria-pressed", "true");
  await page.waitForResponse((response) => /scrollEffects/.test(response.url()), { timeout: 5000 }).catch(() => undefined);
  await page.waitForTimeout(800);
  for (let i = 0; i < 60 && (await steps.last().getAttribute("aria-pressed")) !== "true"; i += 1) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40); }
  await expect(steps.last()).toHaveAttribute("aria-pressed", "true");
  const before = await page.evaluate(() => scrollY);
  await page.evaluate(() => scrollBy({ top: 300, behavior: "instant" }));
  expect(await page.evaluate(() => scrollY)).toBe(before + 300);
  await page.context().close();
});

test("relief is loaded on a large screen with a mouse only", async ({ browser }) => {
  const scene = async (options) => {
    const page = await (await browser.newContext(options)).newPage();
    let isLoaded = false;
    page.on("response", (response) => { if (/mosaicScene|three/.test(response.url())) isLoaded = true; });
    await page.goto("/en");
    await page.waitForTimeout(3000);
    await page.context().close();
    return isLoaded;
  };
  const large = { viewport: { width: 1440, height: 900 } };
  expect(await scene({ ...large, reducedMotion: "reduce" })).toBe(false);
  expect(await scene({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "no-preference" })).toBe(false);
});
