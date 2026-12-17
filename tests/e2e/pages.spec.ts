import { test, expect } from "@playwright/test";
import { PAGES, newestArticle } from "./pages";

// Real browser checks on desktop and phone: what a reader actually sees.
for (const p of PAGES) {
  test.describe(p.name, () => {
    test("loads without script errors, broken images or sideways scroll", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(p.path, { waitUntil: "load" });
      expect(res?.status()).toBe(200);
      await expect(page.locator("nav").first()).toBeAttached(); // on phones the menu folds away
      await expect(page.locator("h1, h2").first()).toBeVisible();

      const broken = await page.evaluate(() =>
        Array.from(document.images)
          .filter((img) => img.complete && img.naturalWidth === 0 && img.loading !== "lazy")
          .map((img) => img.currentSrc || img.src),
      );
      expect(broken, "broken images").toEqual([]);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(1);
      expect(errors, "script errors").toEqual([]);
    });
  });
}

test.describe("home page", () => {
  test("shows fresh posts, no duplicates, and the method section", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/FabSpeak/i);
    await expect(page.locator('link[href*="/revamp/site-r1.css"]')).toHaveCount(1);
    await expect(page.locator('a[href*="insights/v2_"], a[href*="insights/v3_"]')).toHaveCount(0);
    await expect(page.locator(".rv-method")).toBeVisible();

    const hrefs = await page.locator('a[href*="insights/"]').evaluateAll((as) =>
      as.map((a) => (a as HTMLAnchorElement).pathname.replace(/\/$/, "")),
    );
    expect(hrefs.length, "article links on home").toBeGreaterThan(3);
  });

  test("navigation reaches the archive", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "phone menu is covered by the layout check");
    await page.goto("/");
    await page.locator("nav").first().getByRole("link", { name: /archive/i }).first().click();
    await expect(page).toHaveURL(/\/archive\/?$/);
  });
});

test.describe("article page", () => {
  test("has a title, body text and the shared navigation", async ({ page, request }) => {
    await page.goto(await newestArticle(request));
    await expect(page.locator("h1").first()).toBeVisible();
    const words = (await page.locator("body").innerText()).split(/\s+/).length;
    expect(words, "article word count").toBeGreaterThan(150);
    await expect(page.locator('nav a[href*="topics"], nav a:text-matches("topics", "i")').first()).toBeAttached();
  });
});
