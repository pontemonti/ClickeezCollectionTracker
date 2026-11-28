// Unlike Series 3, there's no published community cheat sheet for Care Bears - this is built
// up directly from the collector's own box openings as they're reported, so it starts small and
// grows over time. Box ids are just the order boxes were recorded in, not an official numbering.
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
window.CLICKEEZ_PACKS['care-bears'] = {
  sourceNote: "No published cheat sheet exists for this line yet, so this is recorded directly from the collector's own box openings. Treat it as a work in progress - it only knows about the boxes seen so far.",
  packTypes: [
    {
      id: '1pack',
      label: '1-Pack',
      description: 'Fully blind - no guaranteed display piece, just 1 mystery pull',
      boxes: [{ id: '1pack-a', display: [], pulls: [[17], [20]] }],
    },
    {
      id: '3pack',
      label: '3-Pack',
      description: '2 guaranteed display pieces + 1 mystery pull, often with a bonus charm too',
      boxes: [
        { id: '3pack-a', display: [10, 12], pulls: [[8]] },
        {
          id: '3pack-b',
          display: [14, 18],
          pulls: [[31], { pool: [22], bonusCharms: ['c5'] }],
        },
        { id: '3pack-c', display: [4, 20], pulls: [[13]] },
        {
          id: '3pack-d',
          display: [9, 21],
          pulls: [
            { pool: [23], bonusCharms: ['c5'] },
            { pool: [13], bonusCharms: ['c1'] },
          ],
        },
        {
          id: '3pack-e',
          display: [16, 25],
          pulls: [{ pool: [2], bonusCharms: ['c3'] }],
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
          display: [17, 4, 19, 12],
          pulls: [
            { pool: [30, 15, 20], bonusCharms: ['c3'] },
            { pool: [8, 25, 32], bonusCharms: ['c5'] },
          ],
        },
        {
          id: '7pack-b',
          display: [24, 7, 10, 15],
          pulls: [{ pool: [13, 5, 21], bonusCharms: ['c4'] }],
        },
        {
          id: '7pack-c',
          display: [1, 22, 14, 8],
          pulls: [{ pool: [7, 5, 16], bonusCharms: ['c2']},
                  {pool: [27, 25, 10], bonusCharms: ['c1']}],
        }
      ],
    },
  ],
};
