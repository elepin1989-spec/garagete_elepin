(() => {
  const search = document.querySelector('input[type=search]');
  if (!search) return;
  const groups = [...document.querySelectorAll('.group')];
  const tabs = [...document.querySelectorAll('.tabs a')];
  const heading = document.querySelector('#heading');
  const title = heading.textContent;
  const normalize = str => str.toLowerCase().replace(/[\s-]/g, '');
  const catalog = document.querySelector('#catalog');
  const models = document.querySelector('#all');
  let selected;
  function filter() {
    const value = normalize(search.value);
    for (const group of groups) {
      for (const card of group.querySelectorAll('article')) card.hidden = !normalize(card.id).includes(value);
      group.hidden = Boolean(selected && selected !== group) || !group.querySelector('article:not([hidden])');
    }
    heading.textContent = value ? (document.documentElement.lang === 'ro' ? 'Rezultate' : 'Результаты поиска') : selected?.querySelector('h2')?.textContent || title;
    document.querySelector('#empty').hidden = groups.some(g => !g.hidden);

  }
  function follow() {
    document.querySelector('#lang').hash = location.hash;
    const target = document.getElementById(location.hash.slice(1));
    selected = target?.closest('.group');
    catalog.hidden = Boolean(selected || target === models);
    models.hidden = !catalog.hidden;
    for (const tab of tabs) {
      if (selected && tab.hash === '#' + selected.id) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
    for (const section of models.querySelectorAll('.group section')) section.hidden = Boolean(selected);
    if (!catalog.hidden) {
      if (target === catalog) catalog.scrollIntoView();
      return;
    }
    search.value = '';
    filter();
    if (target.matches('article')) target.scrollIntoView({block:'center'});
    else models.scrollIntoView();
  }
  search.addEventListener('input',filter);
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    a.addEventListener('click',e => {
      if (a.hash === location.hash) {e.preventDefault(); follow();}
    });
  }
  window.addEventListener('hashchange',follow);

  follow();
})();
