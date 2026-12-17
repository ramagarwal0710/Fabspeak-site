# Testing fabspeak.com

Three tools, chosen because they test the live site the way readers meet it and all run free on GitHub Actions:

| What | Tool | Fails the run when |
|---|---|---|
| Pages work on desktop and phone | Playwright (Chromium, Pixel 7 size) | a page is not 200, a script errors, an image is broken, the page scrolls sideways, old v2_/v3_ links stop redirecting, duplicate cards come back, the revamp styles go missing |
| Accessibility | axe-core inside Playwright | a critical WCAG A/AA problem; serious ones are listed in the report |
| Speed and quality | Lighthouse CI, desktop and phone | accessibility or SEO under 90, layout shift over 0.1 (speed under target only warns for now) |
| Broken links | linkinator | any fabspeak.com link on the home, archive, Fab Laughs or About page that does not load |

## When it runs

- Every push to this repo
- Every morning at 12:00 UTC (7 AM New York), so a bad publish from the PC or a skill shows up within a day
- On demand: GitHub > Actions > "fabspeak.com checks" > Run workflow (you can point it at another address)

Results: GitHub > Actions. Each run keeps the Playwright report (screenshots and traces of failures) and the link list for 14 days; Lighthouse prints a link to its full report.

## Keep the employer name off the site

Add a repository secret named `BLOCKED_TERMS` (Settings > Secrets and variables > Actions) with the words to keep off
fabspeak.com, separated by commas. The check reads it at run time, so the words never sit in this public repo.

## Run it on a computer

```
npm install
npx playwright install chromium
npm test                     # everything
npm run test:smoke           # quick HTTP checks only
SITE_URL=http://localhost:8787 npm test   # against `wrangler dev`
npm run lighthouse
npm run links
```

## Adding a page to the checks

Add it to `PAGES` in `tests/e2e/pages.ts`.
