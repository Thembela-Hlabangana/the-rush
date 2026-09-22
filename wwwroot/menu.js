(function () {
  const aboutBtn = document.getElementById('about-us-btn');
  const logoutBtn = document.getElementById('menu-logout-btn');
  const aboutDialog = document.getElementById('about-us-dialog');

  aboutBtn.addEventListener('click', () => {
    aboutDialog.showModal();
  });

  logoutBtn.addEventListener('click', () => {
    try {
      sessionStorage.removeItem('rushUsername');
    } catch (err) {
      // sessionStorage unavailable; still navigate to login.
    }
    window.location.href = 'index.html';
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('dialog').close();
    });
  });
})();
