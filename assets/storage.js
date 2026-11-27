// Shared localStorage helpers. Data lives only in this browser on this device.
//
// Multiple "collections" can live side by side (your own + any you've imported from
// friends). Keys look like: clickeez.owned.<collectionId>.<seriesId>.<charId>
//
// Most functions here (clickeezGetOwned, clickeezSetOwned, clickeezSeriesStats,
// clickeezResetSeries) operate on whichever collection is currently "active" - the one
// being viewed/edited on screen - so call sites that only ever cared about "the"
// collection don't need to change. Use the *InCollection variants when you need to read
// a specific collection regardless of what's active (e.g. the trade-suggestion tool).

const CLICKEEZ_OWNED_PREFIX = 'clickeez.owned.';
const CLICKEEZ_COLLECTIONS_KEY = 'clickeez.collections';
const CLICKEEZ_ACTIVE_KEY = 'clickeez.activeCollection';
const CLICKEEZ_DEFAULT_COLLECTION_ID = 'mine';

function clickeezSafeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function clickeezSafeSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    // localStorage unavailable (private browsing etc) - fail silently
  }
}

function clickeezSafeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    // ignore
  }
}

// --- Collection registry -----------------------------------------------------------

function clickeezGenerateId() {
  return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function clickeezMigrateLegacyData() {
  // Pre-multi-collection versions stored keys as clickeez.owned.<seriesId>.<charId>.
  // Detect any such key (no collection segment) and move it under the default collection.
  let keys;
  try {
    keys = Object.keys(localStorage);
  } catch (e) {
    return;
  }
  const collections = clickeezRawCollections();
  const knownCollectionIds = new Set(collections.map((c) => c.id));
  const seriesIds = new Set((window.CLICKEEZ_MANIFEST || []).map((m) => m.id));

  keys.forEach((key) => {
    if (!key.startsWith(CLICKEEZ_OWNED_PREFIX)) return;
    const rest = key.slice(CLICKEEZ_OWNED_PREFIX.length);
    const firstSegment = rest.split('.')[0];
    // Legacy key: clickeez.owned.<seriesId>.<charId...> where seriesId is a known series.
    if (seriesIds.has(firstSegment) && !knownCollectionIds.has(firstSegment)) {
      const value = clickeezSafeGet(key);
      if (value !== null) {
        clickeezSafeSet(CLICKEEZ_OWNED_PREFIX + CLICKEEZ_DEFAULT_COLLECTION_ID + '.' + rest, value);
      }
      clickeezSafeRemove(key);
    }
  });
}

function clickeezRawCollections() {
  const raw = clickeezSafeGet(CLICKEEZ_COLLECTIONS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function clickeezSaveCollections(list) {
  clickeezSafeSet(CLICKEEZ_COLLECTIONS_KEY, JSON.stringify(list));
}

function clickeezEnsureDefaultCollection() {
  let collections = clickeezRawCollections();
  if (!collections.length) {
    collections = [
      {
        id: CLICKEEZ_DEFAULT_COLLECTION_ID,
        name: 'My Collection',
        createdAt: new Date().toISOString(),
        imported: false,
      },
    ];
    clickeezSaveCollections(collections);
  }
  if (!clickeezSafeGet(CLICKEEZ_ACTIVE_KEY)) {
    clickeezSafeSet(CLICKEEZ_ACTIVE_KEY, collections[0].id);
  }
  return collections;
}

// Run migration + default-collection setup once per page load.
clickeezMigrateLegacyData();
clickeezEnsureDefaultCollection();

function clickeezGetCollections() {
  return clickeezRawCollections();
}

function clickeezGetCollection(id) {
  return clickeezRawCollections().find((c) => c.id === id) || null;
}

function clickeezGetActiveCollectionId() {
  return clickeezSafeGet(CLICKEEZ_ACTIVE_KEY) || CLICKEEZ_DEFAULT_COLLECTION_ID;
}

function clickeezGetActiveCollection() {
  return clickeezGetCollection(clickeezGetActiveCollectionId()) || clickeezRawCollections()[0];
}

function clickeezSetActiveCollectionId(id) {
  clickeezSafeSet(CLICKEEZ_ACTIVE_KEY, id);
}

function clickeezIsActiveCollectionReadOnly() {
  const active = clickeezGetActiveCollection();
  return !!(active && active.imported);
}

function clickeezRenameCollection(id, newName) {
  const collections = clickeezRawCollections();
  const entry = collections.find((c) => c.id === id);
  if (!entry) return;
  entry.name = newName;
  clickeezSaveCollections(collections);
}

// Throws if deleting `id` would leave zero editable (non-imported) collections - you
// always need at least one collection you can actually edit.
function clickeezDeleteCollection(id) {
  const all = clickeezRawCollections();
  const target = all.find((c) => c.id === id);
  if (!target) return;
  const remainingEditable = all.filter((c) => c.id !== id && !c.imported);
  if (!target.imported && remainingEditable.length === 0) {
    throw new Error(
      "You need at least one editable collection. Mark another collection as yours first, or this would leave you with nothing to track."
    );
  }
  const collections = all.filter((c) => c.id !== id);
  clickeezSaveCollections(collections);
  // Remove its owned.* keys.
  let keys;
  try {
    keys = Object.keys(localStorage);
  } catch (e) {
    keys = [];
  }
  const prefix = CLICKEEZ_OWNED_PREFIX + id + '.';
  keys.forEach((key) => {
    if (key.startsWith(prefix)) clickeezSafeRemove(key);
  });
  if (clickeezGetActiveCollectionId() === id) {
    const fallback = collections.find((c) => !c.imported) || collections[0];
    clickeezSetActiveCollectionId(fallback ? fallback.id : CLICKEEZ_DEFAULT_COLLECTION_ID);
  }
}

// Flips a collection from "imported, read-only" to editable in place - lets you adopt
// an imported snapshot as a collection you can update directly, without touching its data.
function clickeezMarkCollectionEditable(id) {
  const collections = clickeezRawCollections();
  const entry = collections.find((c) => c.id === id);
  if (!entry) return;
  entry.imported = false;
  entry.importedFrom = null;
  clickeezSaveCollections(collections);
}

// Adds sourceId's owned counts on top of targetId's (per character). Leaves sourceId
// untouched - typically used to fold an imported collection into your editable one.
function clickeezMergeCollectionInto(sourceId, targetId) {
  if (!sourceId || !targetId || sourceId === targetId) return;
  (window.CLICKEEZ_MANIFEST || []).forEach((m) => {
    const data = (window.CLICKEEZ_DATA || {})[m.id];
    if (!data) return;
    data.characters.forEach((c) => {
      const sourceCount = clickeezGetOwnedInCollection(sourceId, m.id, c.id);
      if (sourceCount <= 0) return;
      const targetCount = clickeezGetOwnedInCollection(targetId, m.id, c.id);
      clickeezSetOwnedInCollection(targetId, m.id, c.id, targetCount + sourceCount);
    });
  });
}

function clickeezCreateCollection(name, opts) {
  opts = opts || {};
  const collections = clickeezRawCollections();
  const id = clickeezGenerateId();
  collections.push({
    id,
    name,
    createdAt: new Date().toISOString(),
    imported: !!opts.imported,
    importedFrom: opts.importedFrom || null,
  });
  clickeezSaveCollections(collections);
  return id;
}

// --- Owned counts --------------------------------------------------------------------

function clickeezGetOwnedInCollection(collectionId, seriesId, charId) {
  const v = clickeezSafeGet(CLICKEEZ_OWNED_PREFIX + collectionId + '.' + seriesId + '.' + charId);
  return v ? parseInt(v, 10) || 0 : 0;
}

function clickeezSetOwnedInCollection(collectionId, seriesId, charId, count) {
  const key = CLICKEEZ_OWNED_PREFIX + collectionId + '.' + seriesId + '.' + charId;
  if (count <= 0) clickeezSafeRemove(key);
  else clickeezSafeSet(key, String(count));
}

// Active-collection convenience wrappers (what tracker.js / dashboard.js / packs.js use).
function clickeezGetOwned(seriesId, charId) {
  return clickeezGetOwnedInCollection(clickeezGetActiveCollectionId(), seriesId, charId);
}

function clickeezSetOwned(seriesId, charId, count) {
  if (clickeezIsActiveCollectionReadOnly()) return; // imported collections are read-only snapshots
  clickeezSetOwnedInCollection(clickeezGetActiveCollectionId(), seriesId, charId, count);
}

function clickeezSeriesStatsInCollection(collectionId, seriesId, characters) {
  const countable = characters.filter((c) => !c.excludeFromTotal);
  let have = 0;
  let dupes = 0;
  countable.forEach((c) => {
    const n = clickeezGetOwnedInCollection(collectionId, seriesId, c.id);
    if (n >= 1) have += 1;
    if (n > 1) dupes += n - 1;
  });
  return { have, total: countable.length, dupes, missing: countable.length - have };
}

function clickeezSeriesStats(seriesId, characters) {
  return clickeezSeriesStatsInCollection(clickeezGetActiveCollectionId(), seriesId, characters);
}

function clickeezResetSeries(seriesId, characters) {
  if (clickeezIsActiveCollectionReadOnly()) return;
  characters.forEach((c) => clickeezSetOwned(seriesId, c.id, 0));
}

// --- Export / Import -------------------------------------------------------------------

function clickeezExportCollection(collectionId) {
  const collection = clickeezGetCollection(collectionId);
  const entries = {};
  (window.CLICKEEZ_MANIFEST || []).forEach((m) => {
    const data = (window.CLICKEEZ_DATA || {})[m.id];
    if (!data) return;
    const seriesEntries = {};
    data.characters.forEach((c) => {
      const n = clickeezGetOwnedInCollection(collectionId, m.id, c.id);
      if (n > 0) seriesEntries[c.id] = n;
    });
    if (Object.keys(seriesEntries).length) entries[m.id] = seriesEntries;
  });
  return {
    clickeezExport: 1,
    name: collection ? collection.name : 'My Collection',
    exportedAt: new Date().toISOString(),
    entries,
  };
}

function clickeezDownloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Imports a parsed export object as a brand-new collection. Returns the new collection id,
// or throws if the data doesn't look like a Clickeez export.
function clickeezImportCollection(parsed, chosenName) {
  if (!parsed || typeof parsed !== 'object' || !parsed.entries) {
    throw new Error("That file doesn't look like a Clickeez collection export.");
  }
  const id = clickeezCreateCollection(chosenName || parsed.name || 'Imported Collection', {
    imported: true,
    importedFrom: parsed.name || null,
  });
  Object.keys(parsed.entries).forEach((seriesId) => {
    const seriesEntries = parsed.entries[seriesId] || {};
    Object.keys(seriesEntries).forEach((charId) => {
      const count = parseInt(seriesEntries[charId], 10) || 0;
      if (count > 0) clickeezSetOwnedInCollection(id, seriesId, charId, count);
    });
  });
  return id;
}
