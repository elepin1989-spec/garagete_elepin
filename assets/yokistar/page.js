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
  const all = document.querySelector('#all');
  const groups = [...all.children];
  const language = document.querySelector('.gt-switch a');
  let categoryHash;
  all.addEventListener('toggle', event => {
    const card = event.target;
    if (!card.matches('.yk') || card.closest('[hidden]')) return;
    if (card.open) language.hash = card.id;
    else if (language.hash === '#' + card.id) language.hash = categoryHash;
  }, true);

  function view() {
    const target = document.getElementById(location.hash.slice(1));
    const model = target?.matches('.yk') ? target : null;
    const selected = model?.closest("section") || groups.find(group => '#' + group.id === location.hash);
    catalog.hidden = !!selected || location.hash === '#all';
    all.hidden = !catalog.hidden;
    groups.forEach(group => group.hidden = !!selected && group !== selected);
    categoryHash = model ? '#' + selected.id : location.hash;
    language.hash = location.hash;
    if (model) {
      model.open = true;
      model.scrollIntoView({block: 'center'});
      return;
    }
    if (location.hash) (catalog.hidden ? all : catalog).scrollIntoView();
  }
  window.addEventListener('hashchange',view);
  view();
})();
