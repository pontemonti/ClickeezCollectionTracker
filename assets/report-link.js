// Builds a "report a data issue" link for the note-banner on each series page: a
// prefilled GitHub issue (page, data file, and live site version already filled in)
// plus a direct "edit this file on GitHub" link. The markup already has static
// fallback text, so if this script or the fetch fails, nothing breaks.
(function () {
  var GITHUB_REPO = 'pontemonti/ClickeezCollectionTracker';

  window.clickeezRenderReportLink = function (containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    var seriesId = document.body.dataset.series;
    var entry = (window.CLICKEEZ_MANIFEST || []).find(function (m) {
      return m.id === seriesId;
    });
    if (!entry) return;
    var dataFile = seriesId + '.js';

    fetch('version.json', { cache: 'no-store' })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .catch(function () {
        return null;
      })
      .then(function (info) {
        var version = (info && info.version) || 'unknown';
        var title = 'Data issue: ' + entry.title;
        var body = [
          'Page: ' + entry.title + ' (' + entry.file + ')',
          'Data file: data/' + dataFile,
          'Site version: ' + version,
          '',
          'Describe the issue:',
          '',
        ].join('\n');
        var issueUrl =
          'https://github.com/' + GITHUB_REPO + '/issues/new?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
        var editUrl = 'https://github.com/' + GITHUB_REPO + '/edit/main/data/' + dataFile;
        el.innerHTML =
          'Spot a typo? <a href="' + issueUrl + '" target="_blank" rel="noopener">Create an issue</a> or ' +
          '<a href="' + editUrl + '" target="_blank" rel="noopener">edit <code>data/' + dataFile + '</code> on GitHub</a>.';
      });
  };
})();
