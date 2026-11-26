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
