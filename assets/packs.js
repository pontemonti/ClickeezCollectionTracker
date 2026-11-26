// Pack browser + "where to find it" + shopping recommendations.
// Only active on series pages that have matching window.CLICKEEZ_PACKS[seriesId] data.
(function () {
  // App-level setting (not tied to any collection), so it's shared across every
  // collection you switch between and persists across refreshes.
  const ONLY_MISSING_KEY = 'clickeez.settings.onlyMissingPacks';

  function getOnlyMissingSetting() {
    return clickeezSafeGet(ONLY_MISSING_KEY) === '1';
  }

  function setOnlyMissingSetting(value) {
    clickeezSafeSet(ONLY_MISSING_KEY, value ? '1' : '0');
  }

  function packData(seriesId) {
    return (window.CLICKEEZ_PACKS || {})[seriesId];
  }

  function charInfo(seriesId, id) {
    const data = (window.CLICKEEZ_DATA || {})[seriesId];
    if (!data) return null;
    return data.characters.find((c) => c.id === id) || null;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isReadOnly() {
    return typeof clickeezIsActiveCollectionReadOnly === 'function' && clickeezIsActiveCollectionReadOnly();
  }

  // Re-render the whole page (main grid, stats, badges, packs section) after a change made
  // from within the buying guide, so it looks the same as if you'd clicked the card above.
  // Falls back to just re-rendering the packs section if tracker.js hasn't exposed its render.
  function rerenderAll(seriesId) {
    if (typeof window.clickeezRerender === 'function') {
      window.clickeezRerender();
    } else {
      window.renderPacksSection(seriesId);
    }
  }

  function chip(seriesId, id, opts) {
    opts = opts || {};
    const info = charInfo(seriesId, id);
    const data = (window.CLICKEEZ_DATA || {})[seriesId];
    const name = info ? info.name : '#' + id;
    const ownedCount = clickeezGetOwned(seriesId, id);
    const owned = ownedCount >= 1;
    const imgSrc = data && data.imageDir ? `${data.imageDir}/${id}.jpg` : null;
    // Match the same taller aspect ratio used for Epic/Limited portraits on the main
    // tracker page, so these pack images aren't squished into a plain square.
    const rarityClass = opts.big && info
      ? info.rarity === 'rare' || info.rarity === 'ultra-rare'
        ? ' pack-chip-rare'
        : info.rarity === 'limited'
        ? ' pack-chip-limited'
        : ''
      : '';
    const readOnly = isReadOnly();
    const qtyHtml = opts.big ? `<span class="pack-chip-qty">Qty: ${ownedCount}</span>` : '';
    const stepperHtml = opts.big
      ? `<span class="pack-chip-stepper">
          <button type="button" class="pack-chip-btn" data-chip-action="dec" data-char-id="${esc(id)}" ${ownedCount === 0 || readOnly ? 'disabled' : ''} aria-label="Decrease ${esc(name)}">−</button>
          <button type="button" class="pack-chip-btn" data-chip-action="inc" data-char-id="${esc(id)}" ${readOnly ? 'disabled' : ''} aria-label="Increase ${esc(name)}">+</button>
        </span>`
      : '';
    return `
      <span class="pack-chip ${opts.big ? 'pack-chip-big' : ''}${rarityClass} ${owned ? 'owned' : ''} ${opts.faded ? 'faded' : ''}" title="${esc(name)}${owned ? ' (you have this)' : ''}">
        ${imgSrc ? `<img src="${imgSrc}" alt="" loading="lazy">` : ''}
        <span class="pack-chip-label">#${id}${owned ? ' ✓' : ''}</span>
        ${qtyHtml}
        ${stepperHtml}
      </span>`;
  }

  // Bulk +/- for one specific pack variant: a set of ids that genuinely come together in
  // one physical box - the shared display pieces plus one particular pull's own contents,
  // never pulls that don't co-occur (see call sites for how `ids` is built per case).
  function bulkAddHtml(ids) {
    if (!ids || !ids.length) return '';
    const readOnly = isReadOnly();
    const idsJson = esc(JSON.stringify(ids));
    return `
      <div class="pack-box-add">
        <button type="button" class="pack-box-btn" data-box-action="dec" data-box-ids="${idsJson}" ${readOnly ? 'disabled' : ''} aria-label="Remove one of this pack">−</button>
        <span class="pack-box-add-label">This pack</span>
        <button type="button" class="pack-box-btn" data-box-action="inc" data-box-ids="${idsJson}" ${readOnly ? 'disabled' : ''} aria-label="Add one of this pack">+</button>
      </div>`;
  }

  // A pull slot is normally just a plain array of candidate ids. When a bonus charm comes
  // bundled with that specific pull (not a separate, independent draw), the slot is instead
  // `{ pool, bonusCharms }` so the charm stays tied to the exact pull it belongs to.
  function slotPool(slot) {
    return Array.isArray(slot) ? slot : slot.pool || [];
  }

  function slotBonusCharms(slot) {
    return Array.isArray(slot) ? [] : slot.bonusCharms || [];
  }

  // Readable per-box label, e.g. "2-Pack #1" - just the pack type plus its
  // position among the known variants of that type (boxes have no numbering
  // of their own in the source cheat sheets, only letter ids like "2pack-a").
  function packBoxLabel(pt, index) {
    return `${pt.label} #${index + 1}`;
  }

  // Public: sources for a given character, used by tracker.js for "find it in" badges.
  window.clickeezCharSources = function (seriesId, charId) {
    const pd = packData(seriesId);
    if (!pd) return [];
    const sources = [];
    pd.packTypes.forEach((pt) => {
      if (pt.alwaysIncludes && pt.alwaysIncludes.indexOf(charId) !== -1) {
        sources.push({ packLabel: pt.label, boxId: null, type: 'always' });
      }
      (pt.boxes || []).forEach((box) => {
        if ((box.display || []).indexOf(charId) !== -1) {
          sources.push({ packId: pt.id, packLabel: pt.label, boxId: box.id, box, type: 'display' });
        }
        (box.pulls || []).forEach((slot) => {
          const pool = slotPool(slot);
          const bonusCharms = slotBonusCharms(slot);
          if (pool.indexOf(charId) !== -1) {
            sources.push({ packId: pt.id, packLabel: pt.label, boxId: box.id, box, type: 'mystery', poolSize: pool.length });
          }
          if (bonusCharms.indexOf(charId) !== -1) {
            sources.push({ packId: pt.id, packLabel: pt.label, boxId: box.id, box, type: 'mystery', poolSize: bonusCharms.length });
          }
        });
      });
    });
    return sources;
  };

  window.clickeezSourceBadgesHtml = function (seriesId, charId) {
    const sources = window.clickeezCharSources(seriesId, charId);
    if (!sources.length) return '';
    const seen = new Set();
    const pills = sources
      .filter((s) => {
        const key = s.packLabel + '|' + s.boxId + '|' + s.type;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 4)
      .map((s) => {
        if (s.type === 'always') {
          return `<span class="source-pill always">${esc(s.packLabel)}</span>`;
        }
        const href = s.boxId ? `#box-${s.boxId}` : '#packs';
        const label = s.type === 'display' ? s.packLabel : `${s.packLabel} (mystery)`;
        return `<a class="source-pill ${s.type}" href="${href}">${esc(label)}</a>`;
      })
      .join('');
    return `<div class="source-badges">${pills}</div>`;
  };

  // A box is useless to buy once every display piece and every possible mystery pull
  // is already owned - nothing in it could be new. An unidentified "secret bonus" slot
  // is left out of that check since it could still be something you don't have.
  function boxFullyOwned(seriesId, box) {
    const owned = (id) => clickeezGetOwned(seriesId, id) >= 1;
    if (box.secretBonus) return false;
    const displayDone = (box.display || []).every(owned);
    const pullsDone = (box.pulls || []).every(
      (slot) => slotPool(slot).every(owned) && slotBonusCharms(slot).every(owned)
    );
    return displayDone && pullsDone;
  }

  function boxScore(seriesId, box) {
    const owned = (id) => clickeezGetOwned(seriesId, id) >= 1;
    const missingDisplay = (box.display || []).filter((id) => !owned(id));
    let expectedMystery = 0;
    const slots = (box.pulls || []).map((slot) => {
      const pool = slotPool(slot);
      const bonusCharms = slotBonusCharms(slot);
      const missingInPool = pool.filter((id) => !owned(id));
      if (missingInPool.length) expectedMystery += missingInPool.length / pool.length;
      const missingBonus = bonusCharms.filter((id) => !owned(id));
      if (missingBonus.length) expectedMystery += missingBonus.length / bonusCharms.length;
      return { pool, missingInPool, bonusCharms, missingBonus };
    });
    return { missingDisplay, expectedMystery, slots, guaranteedCount: missingDisplay.length };
  }

  function renderRecommendations(seriesId) {
    const pd = packData(seriesId);
    if (!pd) return '';
    const candidates = [];

    pd.packTypes.forEach((pt) => {
      if (pt.alwaysIncludes) {
        const missing = pt.alwaysIncludes.filter((id) => clickeezGetOwned(seriesId, id) < 1);
        if (missing.length) {
          candidates.push({
            packLabel: pt.label,
            boxId: null,
            guaranteedCount: missing.length,
            expectedMystery: 0,
            html: `<strong>${esc(pt.label)}</strong> guarantees ${missing.length} new: ${missing
              .map((id) => chip(seriesId, id))
              .join('')} ${pt.note ? `<div class="reco-note">${esc(pt.note)}</div>` : ''}`,
          });
        }
        return;
      }
      (pt.boxes || []).forEach((box, i) => {
        const score = boxScore(seriesId, box);
        if (score.guaranteedCount === 0 && score.expectedMystery === 0) return;
        const label = packBoxLabel(pt, i);
        const guaranteedHtml = score.missingDisplay.length
          ? `guarantees ${score.missingDisplay.length} new: ${score.missingDisplay.map((id) => chip(seriesId, id)).join('')}`
          : `display pieces already owned`;
        const mysteryHtml = score.slots
          .map((s) => {
            const parts = [];
            if (s.missingInPool.length) {
              parts.push(
                `<div class="reco-mystery">mystery slot could be: ${s.missingInPool
                  .map((id) => chip(seriesId, id))
                  .join('')}</div>`
              );
            }
            if (s.missingBonus.length) {
              parts.push(
                `<div class="reco-mystery">bonus charm could be: ${s.missingBonus
                  .map((id) => chip(seriesId, id))
                  .join('')}</div>`
              );
            }
            return parts.join('');
          })
          .join('');
        candidates.push({
          packLabel: pt.label,
          boxId: box.id,
          guaranteedCount: score.guaranteedCount,
          expectedMystery: score.expectedMystery,
          html: `<strong>${esc(label)}</strong> ${guaranteedHtml}${mysteryHtml}`,
        });
      });
    });

    candidates.sort((a, b) => b.guaranteedCount - a.guaranteedCount || b.expectedMystery - a.expectedMystery);
    const top = candidates.slice(0, 6);

    if (!top.length) {
      return `<div class="reco-panel"><h2>Smart shopping list</h2><p class="empty">Every pack we know about is already fully covered by what you own — nice! New packs may still have something to offer, just not guaranteed.</p></div>`;
    }

    return `
      <div class="reco-panel">
        <h2>Smart shopping list</h2>
        <p class="reco-sub">Best packs to buy next, based on what you're still missing.</p>
        <ol class="reco-list">
          ${top.map((c) => `<li class="reco-item">${c.boxId ? `<a href="#box-${c.boxId}">${c.html}</a>` : c.html}</li>`).join('')}
        </ol>
      </div>`;
  }

  function renderBoxHtml(seriesId, pt, box, index) {
    const displayGroup = (box.display || []).length
      ? `<div class="pack-group">
          <span class="pack-pull-label">Display (guaranteed):</span>
          <div class="pack-chip-row">${box.display.map((id) => chip(seriesId, id, { big: true })).join('')}</div>
        </div>`
      : '';
    const pulls = box.pulls || [];
    const pullGroups = pulls
      .map((slot, i) => {
        const pool = slotPool(slot);
        const bonusCharms = slotBonusCharms(slot);
        const bonusHtml = bonusCharms.length
          ? `<span class="pack-pull-label pack-bonus-label">+ bonus charm:</span>
             <div class="pack-chip-row">${bonusCharms.map((id) => chip(seriesId, id, { big: true })).join('')}</div>`
          : '';
        // The actual "pack" is this one pull's variant: the box's shared display pieces
        // plus whatever this specific pull (and its bonus charm) brought with it - not
        // every pull the box has ever shown, since those don't all come in one box.
        const variantIds = Array.from(new Set([...(box.display || []), ...pool, ...bonusCharms]));
        return `
          <div class="pack-group">
            <div class="pack-pull-label-row">
              <span class="pack-pull-label">Mystery pull ${i + 1}:</span>
              ${bulkAddHtml(variantIds)}
            </div>
            <div class="pack-chip-row">${pool.map((id) => chip(seriesId, id, { big: true })).join('')}</div>
            ${bonusHtml}
          </div>`;
      })
      .join('');
    const secretNote = box.secretBonus
      ? `<div class="pack-pull-slot secret">+ a secret Epic/Legendary piece the community hasn't identified yet</div>`
      : '';
    // A box with no mystery pulls at all (fully guaranteed, no variants to pick from)
    // gets one bulk button for its display pieces instead - there's nothing to scope it to.
    const fallbackBulk = pulls.length ? '' : bulkAddHtml(box.display);
    return `
      <div class="pack-box" id="box-${box.id}">
        <div class="pack-box-heading-row">
          <h4 class="pack-box-heading">${esc(packBoxLabel(pt, index))}</h4>
          ${fallbackBulk}
        </div>
        <div class="pack-groups">${displayGroup}${pullGroups}</div>
        ${secretNote}
      </div>`;
  }

  function renderBrowser(seriesId) {
    const pd = packData(seriesId);
    if (!pd) return '';
    const onlyMissing = getOnlyMissingSetting();

    const sections = pd.packTypes
      .map((pt) => {
        if (pt.alwaysIncludes) {
          const done = (pt.alwaysIncludes || []).every((id) => clickeezGetOwned(seriesId, id) >= 1);
          if (onlyMissing && done) return '';
          return `
            <div class="pack-type">
              <h3>${esc(pt.label)}</h3>
              <p class="pack-type-desc">${esc(pt.description || '')}</p>
              <div class="pack-box" id="box-${pt.id}">
                <div class="pack-box-heading-row">
                  ${bulkAddHtml(pt.alwaysIncludes)}
                </div>
                <div class="pack-groups">
                  <div class="pack-group">
                    <span class="pack-pull-label">Always included:</span>
                    <div class="pack-chip-row">${pt.alwaysIncludes.map((id) => chip(seriesId, id, { big: true })).join('')}</div>
                  </div>
                </div>
                ${pt.note ? `<div class="pack-pull-slot secret">${esc(pt.note)}</div>` : ''}
              </div>
            </div>`;
        }
        const boxesHtml = (pt.boxes || [])
          .map((box, i) => (onlyMissing && boxFullyOwned(seriesId, box) ? '' : renderBoxHtml(seriesId, pt, box, i)))
          .join('');
        if (onlyMissing && !boxesHtml.trim()) return '';
        return `
          <div class="pack-type">
            <h3>${esc(pt.label)}</h3>
            <p class="pack-type-desc">${esc(pt.description || '')}</p>
            ${pt.note ? `<p class="pack-type-note">${esc(pt.note)}</p>` : ''}
            ${boxesHtml}
          </div>`;
      })
      .join('');

    const filterToggleHtml = `
      <label class="pack-filter-toggle">
        <input type="checkbox" id="pack-filter-toggle" ${onlyMissing ? 'checked' : ''}>
        Only show packs with missing characters
      </label>`;

    const sectionsHtml = onlyMissing && !sections.trim()
      ? `<p class="empty">Every pack you know about is already fully covered by what you own - nice! Turn off the filter to browse everything again.</p>`
      : sections;

    return `
      <section class="theme-group" id="packs">
        <h2 class="theme-heading">Where to buy</h2>
        ${filterToggleHtml}
        <div class="note-banner">${esc(pd.sourceNote)}</div>
        <div id="reco-panel-slot"></div>
        <div class="pack-browser">${sectionsHtml}</div>
      </section>`;
  }

  window.renderPacksSection = function (seriesId) {
    const el = document.getElementById('packs-section');
    if (!el) return;
    if (!packData(seriesId)) {
      el.innerHTML = '';
      return;
    }
    const scrollY = window.scrollY;
    el.innerHTML = renderBrowser(seriesId);
    const recoSlot = document.getElementById('reco-panel-slot');
    if (recoSlot) recoSlot.innerHTML = renderRecommendations(seriesId);
    const filterToggle = document.getElementById('pack-filter-toggle');
    if (filterToggle) {
      filterToggle.addEventListener('change', () => {
        setOnlyMissingSetting(filterToggle.checked);
        window.renderPacksSection(seriesId);
      });
    }

    el.querySelectorAll('.pack-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.charId;
        const id = isNaN(raw) ? raw : Number(raw);
        const current = clickeezGetOwned(seriesId, id);
        const next = btn.dataset.chipAction === 'inc' ? current + 1 : Math.max(0, current - 1);
        clickeezSetOwned(seriesId, id, next);
        rerenderAll(seriesId);
      });
    });

    el.querySelectorAll('.pack-box-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ids = JSON.parse(btn.dataset.boxIds || '[]');
        const inc = btn.dataset.boxAction === 'inc';
        ids.forEach((id) => {
          const current = clickeezGetOwned(seriesId, id);
          clickeezSetOwned(seriesId, id, inc ? current + 1 : Math.max(0, current - 1));
        });
        rerenderAll(seriesId);
      });
    });

    window.scrollTo(0, scrollY);
  };
})();
