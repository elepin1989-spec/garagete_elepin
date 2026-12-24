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
  function follow() {
    document.querySelector('#lang').hash = location.hash;
    const target = document.getElementById(location.hash.slice(1));
    if (target === comparison) {
      comparison.open = true;
      comparison.scrollIntoView();
    } else if (cards.includes(target) && target.hidden) {
      form.reset();
      requestAnimationFrame(() => target.scrollIntoView({block:'center'}));
    }
  }
  form.addEventListener('change', filter);
  form.addEventListener('reset', () => requestAnimationFrame(filter));
  document.querySelector('.hero a[href="#compare"]').onclick = () => { comparison.open = true; };
  window.addEventListener('hashchange', follow);
  window.addEventListener('pageshow', filter);
  filter();
  follow();
})();
