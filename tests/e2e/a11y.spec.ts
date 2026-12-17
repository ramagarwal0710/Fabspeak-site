import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PAGES, newestArticle } from "./pages";

// Accessibility with axe-core. Critical problems fail the run; serious ones are
// listed in the report so they can be fixed over time without blocking a publish.
async function audit(page: import("@playwright/test").Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const critical = violations.filter((v) => v.impact === "critical");
  const serious = violations.filter((v) => v.impact === "serious");
  for (const v of serious) {
    test.info().annotations.push({ type: "a11y-serious", description: `${label}: ${v.id} (${v.nodes.length}) ${v.help}` });
  }
  expect(critical.map((v) => `${v.id}: ${v.help}`), `${label} critical accessibility problems`).toEqual([]);
}

test.describe("accessibility", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "run once, on desktop"));
  for (const p of PAGES) {
    test(p.name, async ({ page }) => {
      await page.goto(p.path);
      await audit(page, p.name);
    });
  }
  test("newest article", async ({ page, request }) => {
    await page.goto(await newestArticle(request));
    await audit(page, "article");
  });
});
