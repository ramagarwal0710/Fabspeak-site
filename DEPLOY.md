# fabspeak.com live publishing (no PC needed)

> **Dec 17, 2026: the live Worker is FabSpeak revamp r1.3**, and this branch holds its source
> (`worker/index.js`, `worker/revamp.js`, `worker/revamp.css.txt`, `worker/hairline.min.js.txt`) and its
> uploadable bundle (`worker/index.bundle.js`). The live-publishing switch-on below is already done.
> Never upload an older bundle: it removes the revamp. Site checks are described in `TESTING.md`.

Every content skill (MES skill, mes-funny, AI learning) now publishes in two places:

1. **Cloudflare D1 `fabspeak-posts`** (id `1cb44881-1d02-4bad-b553-12500e272728`): one row per post,
   written with the Cloudflare connector from any device. The Worker serves
   `https://fabspeak.com/insights/<slug>` from this row whenever the static build has no page yet,
   copies the post's image into KV on first view (`/live-img/<slug>`), and adds a
   "Just published" strip to the home and Read pages.
2. **Drive `01_Weekly_Runs/<date>_<slug>/Website_Entry_<slug>.md`**: the archive copy. When the PC is on,
   `auto_publish.py` still builds the full designed page, which then replaces the live one.

## One-time switch-on (the only step left)

The Worker `fabspeak` needs this code and one new binding. Either:

**A. From any device (recommended):** connect the Cloudflare API connector (`https://mcp.cloudflare.com/mcp`)
in claude.ai, then ask Claude: "deploy the fabspeak live-publishing worker". It uploads
`worker/index.bundle.js` with `keep_assets: true`, keeps the ASSETS and SUBS bindings, and adds the D1 binding.

**B. Once from the PC:** copy `worker/index.js` and `worker/headers.json` over `07_Website/worker/`,
add to `07_Website/wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "fabspeak-posts"
database_id = "1cb44881-1d02-4bad-b553-12500e272728"
```

then run `python "07_Website/tools/publish_site.py"`.

After that, publishing never needs the PC again.

## Files
- `worker/index.js` — Worker source (static site + live posts + newsletter + revamp hooks)
- `worker/revamp.js`, `worker/revamp.css.txt`, `worker/hairline.min.js.txt` — the revamp (home, archive and article upgrades)
- `worker/index.bundle.js` — same, with headers inlined, for direct upload through the API
- `d1/schema.sql` — the `posts` table
