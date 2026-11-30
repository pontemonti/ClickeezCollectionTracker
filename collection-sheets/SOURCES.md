# Collection sheet sources

The scan images described below are **not checked into this repo** (see `.gitignore`) —
they're full-page reproductions of manufacturer collector's-guide inserts and community
cheat sheets, which is a meaningfully different copyright situation from the small
per-character crops in `assets/img/<series>/` used by the trackers (those are kept, and
are the only character images in this repo). The scans are kept locally only, for
reference if the transcribed data in `data/*.js` ever needs rechecking.

## Primary source: the user's own scans

The four `*-scan.jpg` files are scans of the user's own physical collector's guide inserts.
These are the source of truth for all four trackers' character data and portrait images
(`assets/img/<series>/`, built by `scripts/crop_*.py`) — flat, evenly lit, and complete,
unlike the fan photos below (which have been deleted; see below).

- **series3-scan.jpg** — Series 3 "Bubble Pops", full guide.
- **hello-kitty-scan.jpg** — Hello Kitty & Friends, full guide.
- **care-bears-scan.jpg** — Care Bears, full guide (confirmed the Common section has 25
  characters, not 20 — the "scanned the guide" correction that fixed `data/care-bears.js`).
- **winter-holiday-scan.jpg** — Winter Holiday, full guide (confirmed only 5 characters,
  no limited edition, and the full name of #176 is "GINGER").

## Pack "cheat sheets" (which box gets you which character)

Added by the user, from the r/clickeez community ("From clickeez community on Reddit" header
visible in the images). These show, per pack size, which character is the guaranteed "display"
piece visible through the packaging window, and which characters are possible "mystery" pulls.
Transcribed into `data/series3-packs.js`. Not official, not guaranteed complete.

Four boxes in the 2-Pack sheet (#3, #4, #7, #10) have a second Epic pull whose name was too
blurry to read off the photo, so it was initially left out rather than guessed. The user later
identified them directly: #3 is #163, #4 is #158, #7 is #153, #10 is #157.

- **series3-cheatsheet-2pack.jpg** — 2-Pack: display + 1 mystery pull, 12 known box variants.
- **series3-cheatsheet-5pack.jpg** — 5-Pack: 3 display pieces + 2 mystery pulls, 5 known box variants.
- **series3-cheatsheet-12pack.jpg** — 12-Pack: 7 display pieces + 2 mystery pulls, 2 known box variants.

## Removed: fan photos from r/clickeez

Four `*-collectors-guide.jpg` files (one per series) and an unused `IMG_0191.jpeg` were
previously kept here for reference — photos other Reddit users posted to r/clickeez, already
superseded by the user's own scans above and unused by the trackers. Someone else's photos,
no longer needed, so they've been deleted rather than kept even locally.
