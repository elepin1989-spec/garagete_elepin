(() => {
  const button = document.querySelector('.store-menu');
  const nav = document.querySelector('#store-nav');
  function menu(open) {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  button.onclick = () => menu(!nav.classList.contains('open'));
  document.addEventListener('click', e => { if (!button.contains(e.target)) menu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      menu(false);
      button.focus();
    }
  });
  function reveal() {
    const id = location.hash.slice(1);
    if (['roi','contact'].includes(id)) {
      const section = document.getElementById(id);
      section.querySelector('details').open = true;
      section.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', reveal);
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash && link.hash === location.hash) reveal();
  });
  reveal();
})();
