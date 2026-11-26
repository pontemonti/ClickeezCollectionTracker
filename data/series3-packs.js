// Transcribed from community "cheat sheet" photos (r/clickeez) - see collection-sheets/SOURCES.md.
// Not official, and not guaranteed complete - some boxes may exist that aren't documented here.
// A few 2-Pack boxes have a second Epic pull that was too blurry to read off the cheat sheet
// photo and had to be identified separately (see SOURCES.md).
//
// Structure per box: `display` = characters always visible/guaranteed in that box.
// `pulls` = array of "mystery slots"; each slot is an array of characters that could appear there
// (one is picked per physical box - we don't know the exact odds, so we treat the pool as uniform).
window.CLICKEEZ_PACKS = window.CLICKEEZ_PACKS || {};
window.CLICKEEZ_PACKS.series3 = {
  sourceNote: 'Pack contents transcribed from fan-made "cheat sheet" photos shared on r/clickeez. Accuracy and completeness are not guaranteed - treat this as a helpful guide, not a certainty.',
  packTypes: [
    {
      id: '2pack',
      label: '2-Pack',
      description: '1 guaranteed display piece + 1 mystery pull',
      guideImage: 'collection-sheets/series3-cheatsheet-2pack.jpg',
      boxes: [
        { id: '2pack-a', display: [105], pulls: [[127], [168]] },
        { id: '2pack-b', display: [109], pulls: [[114], [121]] },
        { id: '2pack-c', display: [110], pulls: [[145], [163]] },
        { id: '2pack-d', display: [115], pulls: [[144], [158]] },
        { id: '2pack-e', display: [116], pulls: [[128], [169]] },
        { id: '2pack-f', display: [120], pulls: [[114], [124]] },
        { id: '2pack-g', display: [130], pulls: [[145], [153]] },
        { id: '2pack-h', display: [132], pulls: [[124], [139]] },
        { id: '2pack-i', display: [138], pulls: [[136], [104]] },
        { id: '2pack-j', display: [141], pulls: [[144], [157]] },
        { id: '2pack-k', display: [142], pulls: [[104], [128]] },
        { id: '2pack-l', display: [143], pulls: [[127], [121]] },
      ],
    },
    {
      id: '5pack',
      label: '5-Pack',
      description: '3 guaranteed display pieces + 2 mystery pulls',
      guideImage: 'collection-sheets/series3-cheatsheet-5pack.jpg',
      boxes: [
        { id: '5pack-a', display: [147, 137, 111], pulls: [[118, 123], [145, 152]] },
        { id: '5pack-b', display: [107, 131, 122], pulls: [[130, 141], [170, 104]] },
        { id: '5pack-c', display: [119, 112, 140], pulls: [[136, 159], [148, 129]] },
        { id: '5pack-d', display: [128, 106, 117], pulls: [[107, 156], [118, 156]] },
        { id: '5pack-e', display: [108, 123, 133], pulls: [[114, 129], [103, 146]] },
      ],
    },
    {
      id: '12pack',
      label: '12-Pack',
      description: '7 guaranteed display pieces + 2 mystery pulls',
      guideImage: 'collection-sheets/series3-cheatsheet-12pack.jpg',
      boxes: [
        {
          id: '12pack-a',
          display: [142, 117, 146, 135, 112, 111, 134],
          pulls: [
            [160, 141, 119, 126, 108],
            [154, 113, 171, 137, 116],
          ],
        },
        {
          id: '12pack-b',
          display: [103, 129, 143, 151, 127, 149, 125],
          pulls: [
            [155, 148, 124, 150, 113],
            [162, 126, 108, 123, 136],
          ],
        },
      ],
    },
    {
      id: 'keyboard',
      label: 'Keyboard Mega Pack',
      description: 'The only way to get the 4 X-clusive characters - always included',
      alwaysIncludes: [164, 165, 166, 167],
      note: 'Also includes 15 Clickeez total (so ~11 more at random from across the series) plus a display keyboard case and light-up bases.',
      boxes: [],
    },
  ],
};
