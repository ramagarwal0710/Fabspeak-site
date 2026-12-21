# FabSpeak revamp layer (r2.1, 21 Dec 2026)

Live on fabspeak.com since 21 Dec 2026, deployed straight to the `fabspeak` Worker through the Cloudflare API.
Assets, bindings, the KV store, the 15-minute health cron and all headers were kept as they were.

## What it adds

| # | Feature | Idea taken from | Where |
|---|---------|-----------------|-------|
| 1 | Wafer map behind the hero portrait: an inspection sweep crosses the die grid twice, then the finished map stays | Animmaster: dot-matrix / perspective-grid backgrounds | Home |
| 2 | Hero number decodes once, like an instrument settling | Animmaster: mono scramble reveal | Home |
| 3 | Receipts strip counts up when it scrolls in | Skiper UI: animated number counter / Vengeance UI: stats counter | Home |
| 4 | Gold cursor spotlight and edge glow on cards and topic doors | Vengeance UI: cursor card / glow border card | Home, archive, topics |
| 5 | One gold line slides under the nav link you point at | Vengeance UI: spotlight navbar | Every page |
| 6 | Reading progress bar and "minutes left" | Animmaster: scroll animations | Every insight |
| 7 | Border beam around the weekly email form, only while on screen | Vengeance UI: border beam | Home |
| 8 | Theme switch spreads out in a circle from the button | Skiper UI: theme animations | Every page |
| 9 | Quick search: press `/` or Ctrl K, or tap the search button on phones | Vengeance UI: command / gooey search | Every page |
| 10 | Cross-fade between pages | Animmaster: page transitions | Every page |

Everything is plain CSS and JS (8 KB + 17 KB, about 9 KB gzipped), no third-party code, inside the existing CSP.
Every effect is off under "reduce motion".

## Files

- `fs-rv.css`, `fs-rv.js`: the layer.
- `build_worker.py`: folds the layer into the worker. It serves the two files at hashed paths under `/rv/`
  and adds one `<link>` and one `<script defer>` to every HTML page with HTMLRewriter.
- `worker/original-index.js`: the worker as it was live before the revamp (publish_site 5eb26e9, 20 Dec 2026).
- `worker/dist-index.js`: the built worker that is live now.

## Important: keep it when you publish from the PC

`publish_site` on the PC uploads its own `worker/index.js` and `site/`. The next run will replace this
worker and the revamp will disappear. To keep it, do one of these once on the PC:

**Option A (simplest, 2 minutes).** Copy `fs-rv.css` and `fs-rv.js` into the site output (for example
`site/rv/`) from the build, and add this line to the `<head>` template in `build_site.py`, after the site CSS:

```html
<link rel="stylesheet" href="/rv/fs-rv.css"><script defer src="/rv/fs-rv.js"></script>
```

**Option B (no template change).** Replace `worker/index.js` with the output of `build_worker.py`
(run it against your current `worker/index.js` instead of `original-index.js`).

Either way, run publish_site once and check that the wafer shows on the home page.

## Roll back

Cloudflare dashboard > Workers > fabspeak > Deployments > roll back to version 89
("publish_site 5eb26e9+dirty 2026-12-20 19:59"), or just run publish_site from the PC.
