(function () {
  const seriesId = document.body.dataset.series;
  const data = (window.CLICKEEZ_DATA || {})[seriesId];
  const manifestEntry = (window.CLICKEEZ_MANIFEST || []).find((m) => m.id === seriesId);

  if (!data) {
    document.getElementById('app').innerHTML = '<p>Missing data for this series.</p>';
    return;
  }

  if (manifestEntry) {
    document.documentElement.style.setProperty('--accent', manifestEntry.accent);
    document.documentElement.style.setProperty('--accent-light', manifestEntry.accentLight);
  }
  document.title = data.title + ' – Clickeez Tracker';

  const countable = data.characters.filter((c) => !c.excludeFromTotal);
  const charms = data.characters.filter((c) => c.excludeFromTotal);
  const readOnly = typeof clickeezIsActiveCollectionReadOnly === 'function' && clickeezIsActiveCollectionReadOnly();

  const readonlyBannerEl = document.getElementById('readonly-banner');
  if (readonlyBannerEl && readOnly) {
    const active = clickeezGetActiveCollection();
    readonlyBannerEl.innerHTML = `<div class="note-banner">You're viewing <strong>${escapeHtml(active ? active.name : 'this collection')}</strong> — an imported, read-only snapshot. Switch to your own collection to make changes.</div>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function rarityBadge(rarity) {
    const labels = {
      common: null,
      rare: 'Rare',
      'ultra-rare': 'Ultra Rare',
      legendary: 'Legendary',
      limited: 'Limited',
      'x-clusive': 'X-clusive',
      charm: 'Charm',
    };
    const label = labels[rarity];
    if (!label) return '';
    return `<span class="badge badge-${rarity}">${label}</span>`;
  }

  function cardHtml(c) {
    const owned = clickeezGetOwned(seriesId, c.id);
    const isMissing = owned === 0;
    let statusHtml;
    let statusClass;
    if (owned === 0) {
      statusHtml = 'Missing';
      statusClass = 'missing-label';
    } else if (owned === 1) {
      statusHtml = 'Have it';
      statusClass = 'have';
    } else {
      statusHtml = `Have (+${owned - 1} dupe${owned - 1 === 1 ? '' : 's'})`;
      statusClass = 'dupe';
    }
    const thumbRarityClass = (c.rarity === 'rare' || c.rarity === 'ultra-rare') ? ' thumb-rare'
      : c.rarity === 'limited' ? ' thumb-limited'
      : '';
    const imgHtml = data.imageDir
      ? `<div class="thumb${thumbRarityClass}"><img src="${data.imageDir}/${c.id}.jpg" alt="" loading="lazy" onerror="this.parentElement.style.display='none'"></div>`
      : '';
    return `
      <div class="card ${isMissing ? 'missing' : ''}" data-char-id="${c.id}">
        ${imgHtml}
        <div class="top-row">
          <span class="number">${typeof c.id === 'number' ? '#' + c.id : ''}</span>
          ${rarityBadge(c.rarity)}
        </div>
        <div class="name">${escapeHtml(c.name)}</div>
        ${c.note ? `<div class="note">${escapeHtml(c.note)}</div>` : ''}
        ${typeof window.clickeezSourceBadgesHtml === 'function' ? window.clickeezSourceBadgesHtml(seriesId, c.id) : ''}
        <div class="stepper">
          <button type="button" data-action="dec" ${owned === 0 || readOnly ? 'disabled' : ''} aria-label="Decrease">−</button>
          <span class="status ${statusClass}">${statusHtml}</span>
          <button type="button" data-action="inc" ${readOnly ? 'disabled' : ''} aria-label="Increase">+</button>
        </div>
      </div>`;
  }

  function groupByTheme(list) {
    const map = new Map();
    list.forEach((c) => {
      if (!map.has(c.theme)) map.set(c.theme, []);
      map.get(c.theme).push(c);
    });
    return map;
  }

  function sectionsHtml(list) {
    const groups = groupByTheme(list);
    let html = '';
    groups.forEach((items, theme) => {
      const have = items.filter((c) => clickeezGetOwned(seriesId, c.id) >= 1).length;
      html += `
        <section class="theme-group">
          <h2 class="theme-heading">${escapeHtml(theme)} <span class="count">${have}/${items.length}</span></h2>
          <div class="card-grid">
            ${items.map(cardHtml).join('')}
          </div>
        </section>`;
    });
    return html;
  }

  function summaryLists() {
    const dupeItems = countable.filter((c) => clickeezGetOwned(seriesId, c.id) > 1);
    const missingItems = countable.filter((c) => clickeezGetOwned(seriesId, c.id) === 0);

    const dupeList = dupeItems.length
      ? `<ul>${dupeItems
          .map((c) => `<li>${escapeHtml(c.name)} ${typeof c.id === 'number' ? '(#' + c.id + ')' : ''} — ${clickeezGetOwned(seriesId, c.id) - 1} extra</li>`)
          .join('')}</ul>`
      : '<p class="empty">No duplicates yet.</p>';

    const missingList = missingItems.length
      ? `<ul>${missingItems.map((c) => `<li>${escapeHtml(c.name)} ${typeof c.id === 'number' ? '(#' + c.id + ')' : ''}</li>`).join('')}</ul>`
      : '<p class="empty">Nothing missing — full set!</p>';

    return `
      <div class="summary-grid">
        <div class="summary-box">
          <h2>Duplicates to trade <button class="copy-btn" id="copy-dupes" ${dupeItems.length ? '' : 'disabled'}>Copy</button></h2>
          ${dupeList}
        </div>
        <div class="summary-box">
          <h2>Still need <button class="copy-btn" id="copy-missing" ${missingItems.length ? '' : 'disabled'}>Copy</button></h2>
          ${missingList}
        </div>
      </div>`;
  }

  function render() {
    const stats = clickeezSeriesStats(seriesId, data.characters);
    const pct = stats.total ? Math.round((stats.have / stats.total) * 100) : 0;

    document.getElementById('topbar-stats').innerHTML = `
      <div class="stats-row">
        <div><strong>${stats.have}/${stats.total}</strong>collected</div>
        <div><strong>${pct}%</strong>complete</div>
        <div><strong>${stats.dupes}</strong>duplicates</div>
        <div><strong>${stats.missing}</strong>missing</div>
      </div>
      <div class="progress-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
    `;

    document.getElementById('summary').innerHTML = summaryLists();
    document.getElementById('sections').innerHTML = sectionsHtml(countable);

    if (charms.length) {
      document.getElementById('charms-section').innerHTML = `
        <section class="theme-group">
          <h2 class="theme-heading">Bonus Charms <span class="count">not counted toward completion</span></h2>
          <div class="card-grid">${charms.map(cardHtml).join('')}</div>
        </section>`;
    }

    attachHandlers();

    if (typeof window.renderPacksSection === 'function') {
      window.renderPacksSection(seriesId);
    }
  }

  function attachHandlers() {
    document.querySelectorAll('.card .stepper button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.card');
        const id = card.dataset.charId;
        const key = isNaN(id) ? id : Number(id);
        const current = clickeezGetOwned(seriesId, key);
        const next = btn.dataset.action === 'inc' ? current + 1 : Math.max(0, current - 1);
        clickeezSetOwned(seriesId, key, next);
        render();
      });
    });

    const copyDupes = document.getElementById('copy-dupes');
    if (copyDupes) {
      copyDupes.addEventListener('click', () => {
        const dupeItems = countable.filter((c) => clickeezGetOwned(seriesId, c.id) > 1);
        const text = `${data.title} — duplicates available to trade:\n` +
          dupeItems.map((c) => `- ${c.name} (${clickeezGetOwned(seriesId, c.id) - 1} extra)`).join('\n');
        navigator.clipboard?.writeText(text);
        copyDupes.textContent = 'Copied!';
        setTimeout(() => (copyDupes.textContent = 'Copy'), 1200);
      });
    }

    const copyMissing = document.getElementById('copy-missing');
    if (copyMissing) {
      copyMissing.addEventListener('click', () => {
        const missingItems = countable.filter((c) => clickeezGetOwned(seriesId, c.id) === 0);
        const text = `${data.title} — still looking for:\n` + missingItems.map((c) => `- ${c.name}`).join('\n');
        navigator.clipboard?.writeText(text);
        copyMissing.textContent = 'Copied!';
        setTimeout(() => (copyMissing.textContent = 'Copy'), 1200);
      });
    }
  }

  const resetBtn = document.getElementById('reset-btn');
  if (readOnly) {
    resetBtn.disabled = true;
    resetBtn.title = "This is a read-only imported collection — switch to your own to make changes.";
  } else {
    resetBtn.addEventListener('click', () => {
      if (confirm(`Reset all "have" marks for ${data.title}? This can't be undone.`)) {
        clickeezResetSeries(seriesId, data.characters);
        render();
      }
    });
  }

  if (data.guideImage) {
    document.getElementById('guide-link').href = data.guideImage;
  }

  // Exposed so the buying guide's own +/- buttons (assets/packs.js) can refresh the whole
  // page - main grid, stats, badges - after a change, not just its own section.
  window.clickeezRerender = render;

  render();
})();
