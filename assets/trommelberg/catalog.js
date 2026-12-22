function showGroup() {
  const target = document.getElementById(location.hash.slice(1));
  const active = target?.closest('.group');
  for (const group of document.querySelectorAll('.group')) {
    group.hidden = Boolean(active && group !== active);
  }
  for (const link of document.querySelectorAll('nav a')) {
    if (active && link.hash === '#' + active.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.getElementById('lang').hash = location.hash;
  if (active) target.scrollIntoView({block: target === active ? 'start' : 'center'});
}
window.addEventListener('hashchange', showGroup);
showGroup();
