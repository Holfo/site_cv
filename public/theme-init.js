// Appliquer les préférences sauvegardées avant le premier rendu (évite tout flash visuel)
(function () {
  try {
    const savedTheme = localStorage.getItem('cv_theme');
    const prefersLight =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
      document.documentElement.classList.add('light-theme');
    }
    if (localStorage.getItem('cv_large_text') === '1') {
      document.documentElement.classList.add('large-text');
    }
  } catch (_) {}
})();
