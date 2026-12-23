(() => {
  const find = s => document.querySelector(s);
  const list = s => [...document.querySelectorAll(s)];
  const film = find('.mx-film select');
  if (film) {
    const video = find('.mx-film video');
    const change = () => {
      video.src = film.value;
      video.play().catch(() => {});
    };
    film.onchange = change;
    list('.mx-film button').forEach((button, i) => button.onclick = () => {
      film.selectedIndex = (film.selectedIndex + (i ? 1 : -1) + film.length) % film.length;
      change();
    });
  }
  const thumbs = list('.mx-thumbs button');
  thumbs.forEach(button => button.onclick = () => {
    find('.maha-detail-intro figure > img').src = button.querySelector('img').src;
    thumbs.forEach(el => el.setAttribute('aria-pressed', el === button));
  });
  const input = find('#maha-search');
  if (!input) return;
  const groups = list('.maha-group');
  const normalize = v => v.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zа-я0-9]/g,'');
  const entries = list('.maha-subgroup').map(el => ({
    el, group: el.closest('.maha-group'),
    cards: [...el.querySelectorAll('article')].map(card => [card,normalize('maha '+el.querySelector('h3').textContent+' '+card.dataset.model+' '+card.dataset.code+' '+(card.querySelector('.maha-description')?.textContent || ''))])
  }));
  function view(reset) {
    const hash = location.hash.slice(1);
    const target = document.getElementById(hash);
    const model = target?.closest('.maha-card');
    const lifts = find('#maha-lifts');
    const kind = hash.startsWith('maha-lifts-') ? hash.slice(11) : '';
    const selected = kind ? lifts : target?.closest('.maha-group');
    const home = !selected && hash !== 'all';
    find('.mx-hero').hidden = find('#catalog').hidden = !home;
    find('.maha-page > .container').hidden = home;
    if (reset) input.value = '';
    if (home) {
      if (hash === 'catalog') find('#catalog').scrollIntoView();
      else if (!hash || hash==='top') window.scrollTo(0,0);
      return;
    }
    const back = find('.mx-back');
    const ro = document.documentElement.lang === 'ro';
    back.href = kind || model && selected === lifts ? '#maha-lifts' : '#catalog';
    back.textContent = back.hash === '#maha-lifts' ? (ro ? '← Tipuri de elevatoare' : '← Типы подъёмников') : (ro ? '← Toate categoriile' : '← Все категории');
    const words = input.value.split(/\s+/).map(normalize).filter(Boolean);
    const chooser = hash === 'maha-lifts' && !words.length;
    find('.mx-types').hidden = !chooser;
    find('.mx-more').hidden = selected !== lifts;
    const exactModel = words.length && entries.some(e => (!selected || e.group === selected) &&
      (!kind || kind === 'all' || e.el.dataset.type?.split(' ').includes(kind)) &&
      e.cards.some(([card]) => normalize(card.dataset.model).includes(words.join(''))));
    let total = 0;
    for (const group of groups) {
      let found = false;
      for (const e of entries) {
        if (e.group !== group) continue;
        const eligible = (!selected || selected === group) && !chooser &&
          (!kind || kind==='all' || e.el.dataset.type?.split(' ').includes(kind));
        let matches = 0;
        for (const [card,text] of e.cards) {
          card.hidden = !eligible || (exactModel ? !normalize(card.dataset.model).includes(words.join('')) :
            !words.every(word => text.includes(word)));
          if (!card.hidden) matches++;
        }
        e.el.hidden = !matches;
        found ||= !!matches;
        total += matches;
      }
      group.hidden = !found && !(chooser && group === lifts);
    }
    find('.maha-empty').hidden = chooser || !!total;
    list('.maha-nav a').forEach(a => {
      if (a.hash.slice(1) === selected?.id) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    if (reset) {
      window.scrollTo({top:0,behavior:'instant'});
      if (model) model.scrollIntoView({block:'center',behavior:'instant'});
    }
  }
  input.oninput = () => view(false);
  window.addEventListener('hashchange', () => view(true));
  list('.maha-nav a,.mx-more a').forEach(a => a.onclick = () => {
    if (a.hash === location.hash) view(true);
  });
  view(true);
})();
