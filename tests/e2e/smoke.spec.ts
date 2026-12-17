import { test, expect } from "@playwright/test";
import { PAGES, BLOCKED_TERMS, newestArticle } from "./pages";

// Fast checks over HTTP: status codes, security headers, redirects, health.
test.describe("site responds @smoke", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "HTTP checks run once"));
  for (const p of PAGES) {
    test(`${p.name} returns 200 with security headers`, async ({ request }) => {
      const res = await request.get(p.path);
      expect(res.status()).toBe(200);
      const h = res.headers();
      expect(h["content-type"]).toContain("text/html");
      expect(h["content-security-policy"], "CSP header").toBeTruthy();
      expect(h["x-content-type-options"]).toBe("nosniff");
    });
  }

  test("newest article returns 200", async ({ request }) => {
    const path = await newestArticle(request);
    expect((await request.get(path)).status()).toBe(200);
  });

  test("old v2_/v3_ links redirect to the clean address", async ({ request }) => {
    const path = await newestArticle(request);
    const slug = path.split("/").pop();
    const res = await request.get(`/insights/v3_${slug}`, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers()["location"]).toMatch(new RegExp(`/insights/${slug}/?$`));
  });

  test("unknown page returns 404", async ({ request }) => {
    expect((await request.get("/this-page-does-not-exist-xyz")).status()).toBe(404);
  });

  test("health endpoint is up", async ({ request }) => {
    expect((await request.get("/api/health")).status()).toBe(200);
  });

  test("revamp styles and drawing script are served", async ({ request }) => {
    const css = await request.get("/revamp/site-r1.css");
    expect(css.status()).toBe(200);
    expect(css.headers()["content-type"]).toContain("text/css");
    expect((await request.get("/revamp/hairline-r1.js")).status()).toBe(200);
  });

  test("no blocked words on the main pages", async ({ request }) => {
    test.skip(BLOCKED_TERMS.length === 0, "BLOCKED_TERMS secret not set");
    for (const p of PAGES) {
      const text = (await (await request.get(p.path)).text()).toLowerCase();
      for (const term of BLOCKED_TERMS) expect(text, `${p.path} mentions a blocked word`).not.toContain(term);
    }
  });
});
