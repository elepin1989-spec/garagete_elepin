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
  const back = document.createElement('a');
  back.className = 'yk-back';
  all.prepend(back);
  let previous = null;
  all.addEventListener('click', event => {
    const summary = event.target.closest('.yk summary');
    if (!summary) return;
    event.preventDefault();
    location.hash = summary.parentNode.id;
  });

  function view() {
    const target = document.getElementById(location.hash.slice(1));
    const model = target?.matches('.yk') ? target : null;
    const selected = model?.closest('section') || groups.find(group => '#' + group.id === location.hash);
    catalog.hidden = !!selected || location.hash === '#all';
    all.hidden = !catalog.hidden;
    groups.forEach(group => group.hidden = !!selected && group !== selected);
    language.hash = location.hash;
    const request = document.querySelector('.request');
    const url = new URL(request.href);
    if (model) url.searchParams.set('model', model.querySelector('summary span').textContent.trim());
    else url.searchParams.delete('model');
    request.href = url.href;
    all.classList.toggle('yk-focus', !!model);
    back.hidden = !model;
    if (previous && previous !== model) previous.open = false;
    if (model) {
      model.open = true;
      back.href = '#' + selected.id;
      back.textContent = '← ' + selected.querySelector('h2').textContent;
      back.focus({preventScroll:true});
    }
    if (!model && previous && previous.offsetWidth) {
      previous.querySelector('summary').focus({preventScroll:true});
      previous.scrollIntoView({block:'center'});
    } else if (location.hash) {
      (catalog.hidden ? all : catalog).scrollIntoView();
    }
    previous = model;
  }
  window.addEventListener('hashchange',view);
  view();
})();
