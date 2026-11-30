# Clickeez Collection Tracker

A static, no-build-tools site for tracking a personal Clickeez keycap collection across four series:

- **Series 3: Bubble Pops** — 70 characters across 4 themes
- **Hello Kitty & Friends** — 31 characters
- **Care Bears** — 33 characters
- **Winter Holiday** — 5 characters

Track what you have, what's missing, what's spare to trade, and get guidance on which packs are worth buying next.

## Features

- **Collection tracker** per series — mark characters owned, with duplicate counts.
- **Multiple collections** — switch between separate named collections (e.g. tracking for different people), export/import as JSON.
- **Buying guide** — for series where pack contents are documented (`data/*-packs.js`), shows which packs/boxes are worth buying based on what's still missing, with per-character and per-pack-variant +/- controls.
- **Suggest trades** — compare collections to find duplicates one collection has that another is missing.

## Running locally

This is a static site — no build step, no dependencies. Serve the folder with any static file server, e.g.:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Data

- `data/*.js` — character lists per series, transcribed from the user's own scans of the manufacturer's collector's-guide inserts (see [collection-sheets/SOURCES.md](collection-sheets/SOURCES.md)).
- `data/*-packs.js` — pack/box sourcing data (which characters are guaranteed vs. random "mystery pulls" in each pack type), built up from community cheat sheets and/or personal pack-opening records. Not official and not guaranteed complete.

## Copyright note

`assets/img/<series>/` holds small, cropped single-character images used so the UI can show
what each piece looks like — kept in this repo. The full collector's-guide scans and cheat
sheets those were cropped from are **not** in this repo (or on the live site) since they
reproduce entire pages of manufacturer print material rather than just a single character;
see [collection-sheets/SOURCES.md](collection-sheets/SOURCES.md) for details. Product and
character names (Clickeez, Care Bears, Hello Kitty, etc.) belong to their respective owners
and are used here only to describe this fan-made, non-commercial tracker.

All collection data (what you own) is stored only in the browser's `localStorage`, on that device — nothing is sent anywhere.

## Analytics

Every page includes the [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) beacon script, so page-view/visitor counts are visible at [dash.cloudflare.com](https://dash.cloudflare.com) under Web Analytics. It's cookie-free and doesn't involve moving DNS to Cloudflare — it's just a `<script>` tag tied to the site's token. It only tracks page views; it doesn't see any collection data (that never leaves `localStorage`).

## Deployment & versioning

Every push to `main` is deployed automatically to [clickeez.pontemonti.net](https://clickeez.pontemonti.net) by `.github/workflows/azure-static-web-apps-happy-pond-0274f331e.yml` (Azure Static Web Apps).

**Versioning is fully automatic — nothing to remember to do.** On every push to `main`, before deploying, the workflow:

1. Looks at the latest `vX.Y.Z` tag reachable from history (starts at `v0.0.0` if there isn't one yet).
2. Bumps it — **PATCH by default** (`v1.0.0` → `v1.0.1`), creates an annotated tag on the commit being deployed, and pushes that tag back to the repo.
3. Runs `git describe` (which now resolves cleanly to that brand-new tag) and writes it to `version.json` at the site root, along with the build timestamp and short commit SHA.

`assets/version.js` reads `version.json` and shows it in the footer of every page, so **it's always obvious which version is live** — you can also check it directly at [clickeez.pontemonti.net/version.json](https://clickeez.pontemonti.net/version.json).

### Controlling the bump size

Every push bumps **PATCH** by default (`v1.0.0` → `v1.0.1`) — right for small fixes and tweaks. For a bigger change, add a trailer line to the commit message (its own line, exactly `Version-Bump: minor` or `Version-Bump: major` — this exact-line format is deliberate, so the words "minor"/"major" showing up elsewhere in a commit message can't accidentally trigger it):

| When to use | Trailer | Result |
|---|---|---|
| Bug fixes, small tweaks, copy/content changes *(the default — nothing to add)* | — | PATCH: `v1.0.0` → `v1.0.1` |
| A new feature, or adding a new series/tracker | `Version-Bump: minor` | MINOR: `v1.0.5` → `v1.1.0` |
| A breaking change (e.g. changed export/import format, removed a feature) | `Version-Bump: major` | MAJOR: `v1.4.2` → `v2.0.0` |

Example:
```bash
git commit -m "$(printf 'Add Winter Holiday 2 series\n\nVersion-Bump: minor')"
git push
```

If you forget to add the trailer for a change that deserved MINOR/MAJOR, it's not a big deal — just push a follow-up commit with the trailer (or push a manual tag, below) to correct it going forward.

### Manual tags still work

You can still push your own tag ahead of time (e.g. `git tag -a v2.0.0 -m "..." && git push origin v2.0.0`) if you want to land on a specific number — the next push to `main` will then bump PATCH/MINOR/MAJOR *from that tag*, same as always.
