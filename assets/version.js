// version.json is generated at deploy time by the GitHub Actions workflow from `git describe`.
// Locally (no build step run) it won't exist, so this just shows nothing.
(function () {
  fetch('version.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; })
    .then(function (info) {
      if (!info || !info.version) return;
      document.querySelectorAll('footer.page-footer').forEach(function (footer) {
        var span = document.createElement('span');
        span.className = 'app-version';
        span.textContent = info.version;
        footer.appendChild(span);
      });
    });
})();
