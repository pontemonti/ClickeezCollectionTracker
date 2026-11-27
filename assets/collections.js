// Collection switcher (small dropdown, usable on every page) + full management panel
// (dashboard only): rename, export, import, delete.
(function () {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function slugify(name) {
    return (
      String(name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'collection'
    );
  }

  // --- Small switcher, shown at the top of the dashboard and every series page ---------

  window.renderCollectionSwitcher = function (containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const collections = clickeezGetCollections();
    const activeId = clickeezGetActiveCollectionId();
    const active = clickeezGetCollection(activeId);

    const options = collections
      .map((c) => `<option value="${esc(c.id)}" ${c.id === activeId ? 'selected' : ''}>${esc(c.name)}${c.imported ? ' (imported)' : ''}</option>`)
      .join('');

    el.innerHTML = `
      <div class="collection-switcher">
        <label for="collection-select">Viewing:</label>
        <select id="collection-select">${options}</select>
        ${active && active.imported ? '<span class="readonly-badge">read-only</span>' : ''}
        <a class="manage-link" href="index.html#collections">Manage collections</a>
      </div>`;

    document.getElementById('collection-select').addEventListener('change', (e) => {
      clickeezSetActiveCollectionId(e.target.value);
      location.reload();
    });
  };

  // --- Full management panel (dashboard) ------------------------------------------------

  function collectionRowHtml(c, activeId) {
    const isActive = c.id === activeId;
    return `
      <div class="collection-row" data-collection-id="${esc(c.id)}">
        <div class="collection-row-main">
          <span class="collection-name" data-display>${esc(c.name)}</span>
          <input class="collection-name-input hidden" type="text" value="${esc(c.name)}" />
          ${c.imported ? '<span class="readonly-badge">imported, read-only</span>' : '<span class="own-badge">yours</span>'}
          ${isActive ? '<span class="active-badge">currently viewing</span>' : ''}
        </div>
        <div class="collection-row-actions">
          ${!isActive ? '<button type="button" data-action="view">View</button>' : ''}
          <button type="button" data-action="rename">Rename</button>
          <button type="button" data-action="export">Export</button>
          ${c.imported ? '<button type="button" data-action="merge">Merge into my collection</button>' : ''}
          ${c.imported ? '<button type="button" data-action="mark-mine">Make this my collection</button>' : ''}
          <button type="button" data-action="delete">Delete</button>
        </div>
      </div>`;
  }

  // Which editable collection "merge into my collection" should target: the active one
  // if it's editable, otherwise the first editable collection, otherwise none.
  function defaultEditableTarget(collections, activeId) {
    const active = collections.find((c) => c.id === activeId);
    if (active && !active.imported) return active;
    return collections.find((c) => !c.imported) || null;
  }

  function renderPanel(el) {
    const collections = clickeezGetCollections();
    const activeId = clickeezGetActiveCollectionId();
    el.innerHTML = `
      <div class="collections-panel" id="collections">
        <h2>Your collections</h2>
        <p class="reco-sub">Each collection tracks its own "have"/"missing"/"duplicates" independently. Export yours to share with a friend, or import theirs to compare.</p>
        <div class="collection-list">${collections.map((c) => collectionRowHtml(c, activeId)).join('')}</div>
        <div class="collections-import-row">
          <button type="button" id="import-btn" class="copy-btn">Import a collection</button>
          <input type="file" id="import-file" accept="application/json,.json" class="hidden" />
          <a class="copy-btn" href="trades.html" style="text-decoration:none; display:inline-block;">Suggest trades →</a>
        </div>
        <div id="import-name-form"></div>
        <div id="collections-error" class="collections-error"></div>
      </div>`;

    el.querySelectorAll('[data-action="view"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('.collection-row').dataset.collectionId;
        clickeezSetActiveCollectionId(id);
        location.reload();
      });
    });

    el.querySelectorAll('[data-action="rename"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = btn.closest('.collection-row');
        const display = row.querySelector('[data-display]');
        const input = row.querySelector('.collection-name-input');
        const isEditing = !input.classList.contains('hidden');
        if (!isEditing) {
          display.classList.add('hidden');
          input.classList.remove('hidden');
          input.focus();
          input.select();
          btn.textContent = 'Save';
        } else {
          const newName = input.value.trim();
          if (newName) {
            clickeezRenameCollection(row.dataset.collectionId, newName);
            renderPanel(el);
            if (typeof window.renderCollectionSwitcher === 'function' && document.getElementById('collection-switcher')) {
              window.renderCollectionSwitcher('collection-switcher');
            }
          } else {
            display.classList.remove('hidden');
            input.classList.add('hidden');
            btn.textContent = 'Rename';
          }
        }
      });
    });

    el.querySelectorAll('[data-action="export"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.closest('.collection-row').dataset.collectionId;
        const collection = clickeezGetCollection(id);
        const data = clickeezExportCollection(id);
        clickeezDownloadJson(data, `clickeez-${slugify(collection ? collection.name : 'collection')}.json`);
      });
    });

    el.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = btn.closest('.collection-row');
        const name = row.querySelector('[data-display]').textContent;
        if (confirm(`Delete "${name}"? This only removes it from this browser - it won't affect anyone else's copy.`)) {
          errorBox.textContent = '';
          try {
            clickeezDeleteCollection(row.dataset.collectionId);
          } catch (e) {
            errorBox.textContent = e.message || 'Could not delete that collection.';
            return;
          }
          // Full reload: the dashboard's overview stats (dashboard.js) only compute once at
          // load time and won't notice the active collection changing otherwise.
          location.reload();
        }
      });
    });

    el.querySelectorAll('[data-action="merge"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = btn.closest('.collection-row');
        const sourceId = row.dataset.collectionId;
        const sourceName = row.querySelector('[data-display]').textContent;
        const target = defaultEditableTarget(collections, activeId);
        errorBox.textContent = '';
        if (!target) {
          errorBox.textContent = 'No editable collection to merge into - mark a collection as yours first.';
          return;
        }
        if (confirm(`Merge "${sourceName}" into "${target.name}"? This adds its counts on top of what "${target.name}" already has. "${sourceName}" is left as-is.`)) {
          clickeezMergeCollectionInto(sourceId, target.id);
          location.reload();
        }
      });
    });

    el.querySelectorAll('[data-action="mark-mine"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = btn.closest('.collection-row');
        const id = row.dataset.collectionId;
        const name = row.querySelector('[data-display]').textContent;
        if (confirm(`Make "${name}" editable? You'll be able to update its counts directly, just like your own collection.`)) {
          clickeezMarkCollectionEditable(id);
          location.reload();
        }
      });
    });

    const importBtn = document.getElementById('import-btn');
    const importFile = document.getElementById('import-file');
    const importForm = document.getElementById('import-name-form');
    const errorBox = document.getElementById('collections-error');

    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', () => {
      const file = importFile.files[0];
      if (!file) return;
      errorBox.textContent = '';
      const reader = new FileReader();
      reader.onload = () => {
        let parsed;
        try {
          parsed = JSON.parse(reader.result);
        } catch (e) {
          errorBox.textContent = "Couldn't read that file — it doesn't look like valid JSON.";
          return;
        }
        if (!parsed || !parsed.entries) {
          errorBox.textContent = "That file doesn't look like a Clickeez collection export.";
          return;
        }
        importForm.innerHTML = `
          <div class="import-name-row">
            <label for="import-name-input">Name this collection:</label>
            <input type="text" id="import-name-input" value="${esc(parsed.name || 'Imported Collection')}" />
            <button type="button" id="import-confirm-btn" class="copy-btn">Import</button>
          </div>`;
        document.getElementById('import-confirm-btn').addEventListener('click', () => {
          const name = document.getElementById('import-name-input').value.trim() || 'Imported Collection';
          try {
            clickeezImportCollection(parsed, name);
          } catch (e) {
            errorBox.textContent = e.message || 'Import failed.';
            return;
          }
          importForm.innerHTML = '';
          importFile.value = '';
          renderPanel(el);
        });
      };
      reader.readAsText(file);
    });
  }

  window.renderCollectionsPanel = function (containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    renderPanel(el);
  };
})();
