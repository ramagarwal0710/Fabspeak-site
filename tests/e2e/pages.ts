// The pages every check walks. Add a slug here when a page matters to you.
export const PAGES = [
  { path: "/", name: "home" },
  { path: "/archive", name: "archive" },
  { path: "/laughs", name: "fab laughs" },
  { path: "/about", name: "about" },
];

// Words that must never appear on the site (for example an employer's name).
// Kept out of this public repo: set the BLOCKED_TERMS secret in GitHub, comma separated.
export const BLOCKED_TERMS = (process.env.BLOCKED_TERMS || "")
  .split(",")
  .map((t) => t.trim().toLowerCase())
  .filter(Boolean);

// The newest article linked from the home page, so article checks follow fresh posts.
export async function newestArticle(request: import("@playwright/test").APIRequestContext) {
  const html = await (await request.get("/")).text();
  const m = html.match(/href="\/?(insights\/[a-z0-9-]{3,120})\/?"/);
  if (!m) throw new Error("No article link found on the home page");
  return "/" + m[1];
}
