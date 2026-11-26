(function () {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const pickerEl = document.getElementById('trade-picker');
  const resultsEl = document.getElementById('trade-results');

  function collectionOptions(selectedId) {
    return clickeezGetCollections()
      .map((c) => `<option value="${esc(c.id)}" ${c.id === selectedId ? 'selected' : ''}>${esc(c.name)}</option>`)
      .join('');
  }

  function renderPicker() {
    const collections = clickeezGetCollections();
    if (collections.length < 2) {
      pickerEl.innerHTML = `
        <div class="note-banner">
          You need at least two collections to compare. Import a friend's exported collection from
          <a href="index.html#collections">Manage collections</a> on the dashboard, then come back here.
        </div>`;
      resultsEl.innerHTML = '';
      return;
    }
    const activeId = clickeezGetActiveCollectionId();
    const otherId = collections.find((c) => c.id !== activeId).id;
    pickerEl.innerHTML = `
      <div class="trade-picker-row">
        <div>
          <label for="trade-a">Collection A</label>
          <select id="trade-a">${collectionOptions(activeId)}</select>
        </div>
        <div class="trade-vs">↔</div>
        <div>
          <label for="trade-b">Collection B</label>
          <select id="trade-b">${collectionOptions(otherId)}</select>
        </div>
      </div>`;
    document.getElementById('trade-a').addEventListener('change', runCompare);
    document.getElementById('trade-b').addEventListener('change', runCompare);
    runCompare();
  }

  function charChip(seriesData, c, extra) {
    const imgSrc = seriesData.imageDir ? `${seriesData.imageDir}/${c.id}.jpg` : null;
    return `
      <span class="pack-chip owned" title="${esc(c.name)}">
        ${imgSrc ? `<img src="${imgSrc}" alt="" loading="lazy">` : ''}
        <span class="pack-chip-label">${esc(c.name)} ${typeof c.id === 'number' ? '#' + c.id : ''} (+${extra})</span>
      </span>`;
  }

  function runCompare() {
    const idA = document.getElementById('trade-a').value;
    const idB = document.getElementById('trade-b').value;
    const collA = clickeezGetCollection(idA);
    const collB = clickeezGetCollection(idB);

    if (idA === idB) {
      resultsEl.innerHTML = '<div class="note-banner">Pick two different collections to compare.</div>';
      return;
    }

    const manifest = window.CLICKEEZ_MANIFEST || [];
    let totalAGives = 0;
    let totalBGives = 0;
    const seriesSections = [];

    manifest.forEach((entry) => {
      const data = (window.CLICKEEZ_DATA || {})[entry.id];
      if (!data) return;
      const countable = data.characters.filter((c) => !c.excludeFromTotal);
      const themeOrder = [];
      const themeGroups = new Map();

      countable.forEach((c) => {
        const ownedA = clickeezGetOwnedInCollection(idA, entry.id, c.id);
        const ownedB = clickeezGetOwnedInCollection(idB, entry.id, c.id);
        const aCanGive = ownedA > 1 && ownedB === 0;
        const bCanGive = ownedB > 1 && ownedA === 0;
        if (!aCanGive && !bCanGive) return;
        if (!themeGroups.has(c.theme)) {
          themeGroups.set(c.theme, { aGives: [], bGives: [] });
          themeOrder.push(c.theme);
        }
        const g = themeGroups.get(c.theme);
        if (aCanGive) {
          g.aGives.push(charChip(data, c, ownedA - 1));
          totalAGives++;
        }
        if (bCanGive) {
          g.bGives.push(charChip(data, c, ownedB - 1));
          totalBGives++;
        }
      });

      if (!themeOrder.length) return;

      const themesHtml = themeOrder
        .map((theme) => {
          const g = themeGroups.get(theme);
          return `
            <div class="trade-theme">
              <h3>${esc(theme)}</h3>
              <div class="trade-cols">
                <div class="trade-col">
                  <div class="trade-col-label">${esc(collA.name)} could give</div>
                  ${g.aGives.length ? g.aGives.join('') : '<p class="empty">Nothing here.</p>'}
                </div>
                <div class="trade-col">
                  <div class="trade-col-label">${esc(collB.name)} could give</div>
                  ${g.bGives.length ? g.bGives.join('') : '<p class="empty">Nothing here.</p>'}
                </div>
              </div>
            </div>`;
        })
        .join('');

      seriesSections.push(`
        <section class="theme-group">
          <h2 class="theme-heading">${entry.icon} ${esc(entry.title)}</h2>
          ${themesHtml}
        </section>`);
    });

    const summary = `
      <div class="reco-panel">
        <h2>${esc(collA.name)} ↔ ${esc(collB.name)}</h2>
        <p class="reco-sub">${totalAGives} thing${totalAGives === 1 ? '' : 's'} ${esc(collA.name)} could give, ${totalBGives} thing${totalBGives === 1 ? '' : 's'} ${esc(collB.name)} could give. Only duplicates matched against something the other side is fully missing count here, and only within the same series and theme.</p>
      </div>`;

    resultsEl.innerHTML = seriesSections.length
      ? summary + seriesSections.join('')
      : summary + '<div class="note-banner">No trade opportunities found between these two collections right now.</div>';
  }

  renderPicker();
})();
