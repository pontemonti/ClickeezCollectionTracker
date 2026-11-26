(function () {
  const manifest = window.CLICKEEZ_MANIFEST || [];
  const grid = document.getElementById('series-grid');

  let totalHave = 0;
  let totalAll = 0;
  let totalDupes = 0;

  const cardsHtml = manifest
    .map((entry) => {
      const data = (window.CLICKEEZ_DATA || {})[entry.id];
      if (!data) return '';
      const stats = clickeezSeriesStats(entry.id, data.characters);
      const pct = stats.total ? Math.round((stats.have / stats.total) * 100) : 0;

      totalHave += stats.have;
      totalAll += stats.total;
      totalDupes += stats.dupes;

      return `
        <a class="series-card" href="${entry.file}" style="--accent:${entry.accent}; --accent-light:${entry.accentLight}">
          <div class="icon">${entry.icon}</div>
          <h2>${entry.title}</h2>
          <p class="sub">${entry.subtitle}</p>
          <div class="pct">${pct}%</div>
          <div class="fraction">${stats.have}/${stats.total} collected</div>
          <div class="progress-wrap" style="background:#eee; margin-top:0.5rem;">
            <div class="progress-bar" style="width:${pct}%; background:${entry.accent};"></div>
          </div>
          ${stats.dupes ? `<div class="dupe-count">${stats.dupes} duplicate${stats.dupes === 1 ? '' : 's'} to trade</div>` : ''}
        </a>`;
    })
    .join('');

  grid.innerHTML = cardsHtml;

  const overallPct = totalAll ? Math.round((totalHave / totalAll) * 100) : 0;
  const activeCollection = typeof clickeezGetActiveCollection === 'function' ? clickeezGetActiveCollection() : null;
  document.getElementById('overall-box').innerHTML = `
    ${activeCollection ? `<div class="viewing-label" style="width:100%;">Viewing <strong>${activeCollection.name.replace(/</g, '&lt;')}</strong>${activeCollection.imported ? ' (read-only)' : ''}</div>` : ''}
    <div>
      <div class="big">${overallPct}%</div>
      <div class="label">overall complete</div>
    </div>
    <div>
      <div class="big">${totalHave}/${totalAll}</div>
      <div class="label">characters collected</div>
    </div>
    <div>
      <div class="big">${totalDupes}</div>
      <div class="label">duplicates to trade</div>
    </div>
  `;
})();
