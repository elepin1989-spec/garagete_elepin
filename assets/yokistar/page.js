(() => {
  const button = document.querySelector('.store-menu');
  const nav = document.querySelector('#store-nav');
  function menu(open) {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded',open);
  }
  button.onclick = () => menu(!nav.classList.contains('open'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') menu(false);
  });
  const catalog = document.querySelector('#catalog');
  if (!catalog) return;
  const all = document.querySelector('#all');
  const groups = [...all.children];
  function view() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('a.yk')) {
      location.replace(target.href);
      return;
    }
    const selected = groups.find(group => group === target);
    catalog.hidden = !!selected || target === all;
    all.hidden = !catalog.hidden;
    groups.forEach(group => group.hidden = !!selected && group !== selected);
    document.querySelector('.gt-switch a').hash = location.hash;
    if (location.hash) (catalog.hidden ? all : catalog).scrollIntoView();
  }
  window.addEventListener('hashchange',view);
  view();
})();
