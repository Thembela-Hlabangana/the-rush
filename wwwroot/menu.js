(function () {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('side-menu');
  const backdrop = document.getElementById('menu-backdrop');
  const aboutBtn = document.getElementById('about-us-btn');
  const helpBtn = document.getElementById('help-btn');
  const logoutBtn = document.getElementById('menu-logout-btn');
  const aboutDialog = document.getElementById('about-us-dialog');
  const helpDialog = document.getElementById('help-dialog');

  function openMenu() {
    menu.classList.add('open');
    backdrop.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    menu.classList.remove('open');
    backdrop.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () => {
    if (menu.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  backdrop.addEventListener('click', closeMenu);

  aboutBtn.addEventListener('click', () => {
    closeMenu();
    aboutDialog.showModal();
  });

  helpBtn.addEventListener('click', () => {
    closeMenu();
    helpDialog.showModal();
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
