(() => {
  const form = document.querySelector('#models form');
  if (!form) return;
  const fields = [...form.querySelectorAll('select')];
  const cards = [...document.querySelectorAll('#models article')];
  const comparison = document.querySelector('#compare');
  function filter() {
    const [tank, flow, volts] = fields.map(field => field.value);
    for (const card of cards) {
      const data = card.dataset;
      const range = +data.flow <= 500 ? '1' : +data.flow <= 900 ? '2' : '3';
      card.hidden = Boolean((tank && tank !== data.tank) ||
        (flow && flow !== range) || (volts && volts !== data.volts));
    }
    document.querySelector('#empty').hidden = cards.some(card => !card.hidden);
  }
  const catalog = document.querySelector('#catalog');
  const models = document.querySelector('#models');
  function follow() {
    document.querySelector('#lang').hash = location.hash;
    const target = document.getElementById(location.hash.slice(1));
    const range = location.hash.match(/^#flow-([123])$/);
    catalog.hidden = Boolean(range || target === models || target === comparison || cards.includes(target));
    models.hidden = !catalog.hidden;
    if (!catalog.hidden) {
      if (target === catalog) catalog.scrollIntoView();
      return;
    }
    form.reset();
    fields[1].value = range ? range[1] : '';
    filter();
    comparison.open = target === comparison;
    (cards.includes(target) || comparison.open ? target : models).scrollIntoView();
  }
  function syncRange() {
    const hash = fields[1].value ? '#flow-' + fields[1].value : '#models';
    history.replaceState(null, '', hash);
    document.querySelector('#lang').hash = hash;
  }
  fields[1].addEventListener('change', syncRange);
  form.addEventListener('change', filter);
  form.addEventListener('reset', event => requestAnimationFrame(() => {
    filter();
    if (event.isTrusted && location.hash.startsWith('#flow-') && !fields[1].value) syncRange();
  }));
  document.querySelector('.hero a[href="#compare"]').onclick = () => { comparison.open = true; };
  window.addEventListener('hashchange', follow);
  window.addEventListener('pageshow', filter);
  filter();
  follow();
})();
