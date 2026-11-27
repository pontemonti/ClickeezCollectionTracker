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

Before uploading, the workflow runs `git describe --tags --always --dirty` and writes the result to `version.json` at the site root, alongside the build timestamp and short commit SHA. `assets/version.js` reads that file and shows it in the footer of every page, so **it's always obvious which commit is live**:

- **No tag reachable from this commit:** the footer shows the short commit SHA (e.g. `f349e3b`) — still uniquely identifies the exact deployed code even if you never tag anything.
- **Deployed commit is a tagged commit:** the footer shows that tag (e.g. `v1.0.0`).
- **Deployed commit is N commits past the last tag:** the footer shows `v1.0.0-3-gabc1234` — the last tag, how many commits since, and the current commit's short hash.

This happens on *every* deploy with no extra steps required — tagging is optional and only changes whether a human-friendly version name or a raw hash is shown.

You can always check the exact version currently live at [clickeez.pontemonti.net/version.json](https://clickeez.pontemonti.net/version.json), or by looking at the footer of any page.

### Cutting a tagged release

Tag a commit when you want a meaningful version number (e.g. after a batch of changes) rather than relying on a commit hash:

```bash
git tag -a v1.1.0 -m "v1.1.0: short description of what changed"
git push origin v1.1.0
```

- If you tag the commit that's *already* deployed, nothing redeploys automatically (tag pushes don't trigger the workflow — only pushes to `main` do). Trigger a redeploy with an empty commit:
  ```bash
  git commit --allow-empty -m "redeploy for v1.1.0"
  git push
  ```
- If you tag right before pushing new commits to `main`, the next push's deploy will pick up the tag automatically — no extra step needed.
- Follow [semver](https://semver.org/) (`vMAJOR.MINOR.PATCH`) for the tag name so `git describe` output stays sensible.
