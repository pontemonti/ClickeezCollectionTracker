// Unlike Series 3, there's no published community cheat sheet for Hello Kitty & Friends -
// this is built up directly from the collector's own box openings as they're reported, so it
// starts small and grows over time. Box ids are just the order boxes were recorded in, not an
// official numbering.
//
// Structure per box: `display` = characters always visible/guaranteed in that box.
// `pulls` = array of independent mystery slots. "Add another pull" always means a new slot -
// that's a literal instruction, not something to second-guess against pack size, physical
// plausibility, or any other "simple math". The only time multiple results share ONE slot's
// pool is when told outright they're different possible outcomes of that same single pull
// (e.g. "those are all in the same pull"). Otherwise, every newly-reported mystery result gets
// its own slot, even for a box that already has one, even for a 1-Pack.
// Each slot is either a plain array of candidate characters, or `{ pool, bonusCharms }` when a
// bonus charm has been seen coming bundled with that slot's pull. A pool/bonusCharms with only
// one entry just means only one outcome has been seen there so far - not that it's guaranteed.
window.CLICKEEZ_PACKS = window.CLICKEEZ_PACKS || {};
window.CLICKEEZ_PACKS['hello-kitty'] = {
  sourceNote: "No published cheat sheet exists for this line yet, so this is recorded directly from the collector's own box openings. Treat it as a work in progress - it only knows about the boxes seen so far.",
  packTypes: [
    {
      id: '1pack',
      label: '1-Pack',
      description: 'Fully blind - no guaranteed display piece, just 1 mystery pull',
      note: 'Comes in a capsule, with a "glowing" base - pressing the key lights up an LED in the base.',
      boxes: [{ id: '1pack-a', display: [], pulls: [[1], [2], [3], [4], [9], [11],[14], [16], [18], [22], [28]] }],
    },
    {
      id: '3pack',
      label: '3-Pack',
      description: '2 guaranteed display pieces + 1 mystery pull, often with a bonus charm too',
      boxes: [
        {
          id: '3pack-a',
          display: [17, 20],
          pulls: [
            { pool: [22], bonusCharms: ['c4'] },
            { pool: [11], bonusCharms: ['c5'] },
          ],
        },
        {
          id: '3pack-b',
          display: [19, 15],
          pulls: [
            { pool: [11], bonusCharms: ['c3'] },
            { pool: [9], bonusCharms: ['c4'] },
          ],
        },
        {
          id: '3pack-c',
          display: [18, 7],
          pulls: [[27], { pool: [13], bonusCharms: ['c1'] }],
        },
        {
          id: '3pack-d', display: [12, 4], pulls: [
            { pool: [26], bonusCharms: ['c2'] },
            { pool: [23], bonusCharms: ['c1'] },
          ],
        },
        {
          id: '3pack-e',
          display: [14, 1],
          pulls: [
            { pool: [30], bonusCharms: ['c2'] },
            { pool: [6], bonusCharms: ['c3'] },
          ],
        },
        {
          id: '3pack-f',
          display: [16, 8],
          pulls: [
            { pool: [21], bonusCharms: ['c3'] },
            { pool: [9], bonusCharms: ['c1'] },
          ],
        },
      ],
    },
    {
      id: '7pack',
      label: '7-Pack',
      description: '4 guaranteed display pieces + 1 or more mystery pulls, often with a bonus charm too',
      boxes: [
        {
          id: '7pack-a',
          display: [4, 15, 16, 22],
          pulls: [{ pool: [21, 9, 3], bonusCharms: ['c5'] }],
        },
        {
          id: '7pack-b',
          display: [1, 2, 17, 20],
          pulls: [
            { pool: [14, 25, 15], bonusCharms: ['c3'] },
            { pool: [23, 29, 10], bonusCharms: ['c4'] },
          ],
        },
        {
          id: '7pack-c',
          display: [5, 6, 13, 19],
          pulls: [
            { pool: [8, 16, 24], bonusCharms: ['c1'] },
            { pool: [12, 10, 3], bonusCharms: ['c2'] },
          ],
        },
      ],
    },
  ],
};
