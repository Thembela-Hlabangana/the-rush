(function () {
  try {
    if (localStorage.getItem('rushTheme') === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (err) {
    // localStorage unavailable; fall back to light theme.
  }
})();
