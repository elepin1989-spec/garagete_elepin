(() => {
  const section = document.querySelector('#hunter-tyre');
  const search = document.querySelector('#hunter-search');
  const grids = [...section.querySelectorAll('.tyre-list')];
  function update() {
    const target = document.getElementById(location.hash.slice(1));
    const group = grids.find(grid => grid.contains(target));
    const searching = /[\p{Letter}\p{Number}]/u.test(search.value);
    section.querySelector('.tyre-pick').hidden = Boolean(group || searching);
    for (const grid of grids) {
      grid.hidden = searching ? !grid.querySelector('.hunter-card:not([hidden])') : group !== grid;
    }
    if (!searching && group) target.scrollIntoView({block:'start',behavior:'instant'});
  }
  search.addEventListener('input',update);
  window.addEventListener('hashchange',update);
  document.querySelector('.hunter-categories').addEventListener('click',update);
  update();
})();
