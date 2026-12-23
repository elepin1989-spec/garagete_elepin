(() => {
  const section = document.querySelector('#models');
  const query = section.querySelector('#query');
  const cards = [...section.querySelectorAll('.model')];
  const tiles = [...document.querySelectorAll('.tile')];
  const pdf = section.querySelector('#pdf');
  const ro = document.documentElement.lang === 'ro';
  const normalize = value => value.toLowerCase().replace(/[\s.\-\/]/g,'');
  let category;
  function filter() {
    const term = normalize(query.value);
    let matches = 0;
    for (const card of cards) {
      card.hidden = Boolean(category && card.dataset.group !== category) ||
        !normalize(card.dataset.model).includes(term);
      if (!card.hidden) matches++;
    }
    section.querySelector('#empty').hidden = matches > 0;
  }
  function render() {
    const hash = location.hash.slice(1);
    const model = cards.find(card => card.id === hash);
    category = model?.dataset.group || hash;
    const tile = tiles.find(link => link.hash === '#' + category);
    if (!tile && hash !== 'all') {
      section.hidden = true;
      tiles.forEach(item => item.removeAttribute('aria-current'));
      return;
    }
    if (!tile) category = '';
    section.querySelector('h2').textContent = tile?.dataset.title ||
      (ro ? 'Toate modelele CEEGOS' : 'Все модели CEEGOS');
    pdf.hidden = !tile;
    if (tile) pdf.href = tile.dataset.pdf;
    query.value = '';
    filter();
    section.hidden = false;
    for (const item of tiles) {
      if (item === tile) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
    (model || section).scrollIntoView({block: model ? 'center' : 'start'});
  }
  query.oninput = filter;
  for (const link of [...tiles, ...document.querySelectorAll('a[href="#all"]')]) {
    link.addEventListener('click', event => {
      if (link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey) render();
    });
  }
  window.addEventListener('hashchange', render);
  render();
})();
