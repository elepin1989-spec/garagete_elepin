(() => {
  const modal = document.querySelector('#modal');
  const query = modal.querySelector('#query');
  const cards = [...modal.querySelectorAll('.model')];
  const tiles = [...document.querySelectorAll('.tile')];
  const pdf = modal.querySelector('#pdf');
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
    modal.querySelector('#empty').hidden = matches > 0;
  }
  function render() {
    const hash = location.hash.slice(1);
    const model = cards.find(card => card.id === hash);
    category = model?.dataset.group || hash;
    const tile = tiles.find(link => link.hash === '#' + category);
    if (!tile && hash !== 'all') {
      if (modal.open) modal.close();
      return;
    }
    if (!tile) category = '';
    modal.querySelector('h2').textContent = tile?.dataset.title ||
      (ro ? 'Toate modelele CEEGOS' : 'Все модели CEEGOS');
    pdf.hidden = !tile;
    if (tile) pdf.href = tile.dataset.pdf;
    query.value = '';
    filter();
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (model) requestAnimationFrame(() => model.scrollIntoView({block:'center',behavior:'instant'}));
  }
  function close() {
    if (history.state?.ceegosModal) history.back();
    else {
      history.replaceState(null,'','#catalog');
      modal.close();
      document.querySelector('#catalog').scrollIntoView();
    }
  }
  for (const link of [...tiles, ...document.querySelectorAll('a[href="#all"]')]) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ceegosModal:true},'',link.hash);
      window.dispatchEvent(new Event('hashchange'));
    });
  }
  modal.querySelector('.close').onclick = close;
  modal.oncancel = event => { event.preventDefault(); close(); };
  query.oninput = () => {filter(); modal.scrollTop = 0;};
  window.addEventListener('hashchange', render);
  render();
})();
