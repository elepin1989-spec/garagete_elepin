(() => {
  const search = document.querySelector('input[type=search]');
  if (!search) return;
  const groups = [...document.querySelectorAll('.group')];
  const tabs = [...document.querySelectorAll('.tabs a')];
  const heading = document.querySelector('#heading');
  const title = heading.textContent;
  const normalize = str => str.toLowerCase().replace(/[\s-]/g, '');
  const mark = () => {
    const current = groups.filter(g => !g.hidden && g.getBoundingClientRect().top < innerHeight * .4).pop() || groups.find(g => !g.hidden);
    tabs.forEach(tab => {
      if (current && tab.hash === '#' + current.id) tab.setAttribute('aria-current','location');
      else tab.removeAttribute('aria-current');
    });
  };
  function filter() {
    const value = normalize(search.value);
    for (const group of groups) {
      for (const card of group.querySelectorAll('article')) card.hidden = !normalize(card.id).includes(value);
      group.hidden = !group.querySelector('article:not([hidden])');
    }
    heading.textContent = value ? (document.documentElement.lang === 'ro' ? 'Rezultate' : 'Результаты поиска') : title;
    document.querySelector('#empty').hidden = groups.some(g => !g.hidden);
    mark();
  }
  function follow() {
    document.querySelector('#lang').hash = location.hash;
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    search.value = '';
    filter();
    if (target.matches('article')) target.scrollIntoView({block:'center'});
    else if (target.matches('.group')) (target === groups[0] ? heading.parentElement : target).scrollIntoView();
  }
  search.addEventListener('input',filter);
  for (const a of document.querySelectorAll('a[href^="#"]')) {
    a.addEventListener('click',e => {
      if (a.hash === location.hash) {e.preventDefault(); follow();}
    });
  }
  window.addEventListener('hashchange',follow);
  window.addEventListener('scroll',mark,{passive:true});
  filter();
  follow();
})();
