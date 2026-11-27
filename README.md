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

- `data/*.js` — character lists per series, transcribed from fan-photographed collector's guides (see [collection-sheets/SOURCES.md](collection-sheets/SOURCES.md)).
- `data/*-packs.js` — pack/box sourcing data (which characters are guaranteed vs. random "mystery pulls" in each pack type), built up from community cheat sheets and/or personal pack-opening records. Not official and not guaranteed complete.

All collection data (what you own) is stored only in the browser's `localStorage`, on that device — nothing is sent anywhere.

## Deployment & versioning

Every push to `main` is deployed automatically to [clickeez.pontemonti.net](https://clickeez.pontemonti.net) by `.github/workflows/azure-static-web-apps-happy-pond-0274f331e.yml` (Azure Static Web Apps).

**Versioning is fully automatic — nothing to remember to do.** On every push to `main`, before deploying, the workflow:

1. Looks at the latest `vX.Y.Z` tag reachable from history (starts at `v0.0.0` if there isn't one yet).
2. Bumps it — **PATCH by default** (`v1.0.0` → `v1.0.1`), creates an annotated tag on the commit being deployed, and pushes that tag back to the repo.
3. Runs `git describe` (which now resolves cleanly to that brand-new tag) and writes it to `version.json` at the site root, along with the build timestamp and short commit SHA.

`assets/version.js` reads `version.json` and shows it in the footer of every page, so **it's always obvious which version is live** — you can also check it directly at [clickeez.pontemonti.net/version.json](https://clickeez.pontemonti.net/version.json).

### Controlling the bump size

The default is a PATCH bump. To bump MINOR or MAJOR instead, include a marker anywhere in the commit message you push to `main`:

| Commit message contains | Result |
|---|---|
| *(nothing special)* | PATCH bump: `v1.0.0` → `v1.0.1` |
| `[minor]` | MINOR bump: `v1.0.5` → `v1.1.0` |
| `[major]` | MAJOR bump: `v1.4.2` → `v2.0.0` |

Example:
```bash
git commit -m "Redesign the buying guide layout [minor]"
git push
```

### Manual tags still work

You can still push your own tag ahead of time (e.g. `git tag -a v2.0.0 -m "..." && git push origin v2.0.0`) if you want to land on a specific number — the next push to `main` will then bump PATCH/MINOR/MAJOR *from that tag*, same as always.
