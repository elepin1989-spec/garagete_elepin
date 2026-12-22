const groups = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('article')];
const lang = document.querySelector('#lang');
function update() {
  for (const card of cards) {
    card.hidden = groups.some(group => {
      const value = group.querySelector('[aria-pressed=true]').value;
      return value && value !== card.dataset[group.dataset.filter];
    });
  }
  document.querySelector('#empty').hidden = cards.some(card => !card.hidden);
}
function select(group, button) {
  for (const option of group.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
}
for (const group of groups) {
  group.addEventListener('click', event => {
    if (!event.target.matches('button')) return;
    select(group, event.target);
    history.replaceState(null, '', location.pathname);
    lang.hash = '';
    update();
  });
}
function reveal() {
  lang.hash = location.hash;
  const card = document.getElementById(location.hash.slice(1));
  if (!cards.includes(card)) return;
  for (const group of groups) select(group, group.querySelector('button'));
  update();
  card.scrollIntoView({block:'center'});
}
window.addEventListener('hashchange', reveal);
reveal();
