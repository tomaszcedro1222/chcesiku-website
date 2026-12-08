/* Native details remains usable without JavaScript. No storage or network calls. */
(() => {
  const menu = document.querySelector('.mobile-nav');
  if (!menu) return;
  const summary = menu.querySelector('summary');
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', event => {
    if (event.matches) menu.open = false;
  });
})();
