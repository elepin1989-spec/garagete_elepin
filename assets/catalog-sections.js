(() => {
  const nav = document.querySelector('.hunter-categories, .maha-nav, .ceegos-categories');
  const search = document.querySelector('#hunter-search, #maha-search, #ceegos-search');
  const empty = document.querySelector('.hunter-no-results, .maha-empty, .ceegos-empty');
  const info = document.querySelector('.hunter-info');
  const normalize = text => text.toLowerCase().normalize('NFD')
    .replace(/\p{Mark}/gu, '').replace(/[^\p{Letter}\p{Number}]/gu, '');

  function indexCard(card) {
    const subgroup = card.closest('.maha-subgroup')?.querySelector('h3');
    const brand = card.matches('.hunter-card') ? 'Hunter' : card.matches('.maha-card') ? 'MAHA' : 'Ceegos';
    const category = card.closest('.hunter-group,.maha-group,.ceegos-group')?.querySelector('h2');
    const fields = [brand, category?.textContent, category?.dataset.ru, category?.dataset.ro, card.dataset.search, card.dataset.modelCodes, card.dataset.model,
      card.dataset.code, card.textContent, subgroup?.dataset.ru, subgroup?.dataset.ro];
    for (const node of card.querySelectorAll('[data-ru], [data-ro]')) {
      fields.push(node.dataset.ru, node.dataset.ro);
    }
    return { card, terms: normalize(fields.join(' ')) };
  }

  const sections = [...nav.querySelectorAll('a[href^="#"], a[data-section]')].map(link => {
    const section = document.getElementById(link.dataset?.section || link.hash.slice(1));
    const subgroups = [...section.querySelectorAll('.maha-subgroup')];
    const groups = (subgroups.length ? subgroups : [section]).map(group => ({
      group,
      cards: [...group.querySelectorAll('.hunter-card, .maha-card, .ceegos-product')].map(indexCard)
    }));
    return { section, link, groups };
  });

  const ro = document.documentElement.lang === 'ro';
  const panel = nav.parentElement;
  const toggle = document.querySelector('.he-toggle') || document.createElement('button');
  if (!toggle.isConnected) {
    toggle.type = 'button';
    toggle.textContent = ro ? 'Categorii și căutare' : 'Рубрики и поиск';
    panel.id ||= 'gt-filters';
    toggle.setAttribute('aria-controls', panel.id);
    panel.before(toggle);
  }
  toggle.classList.add('gt-filter-button');
  panel.classList.add('gt-filter-panel');
  const all = document.createElement('a');
  all.href = location.pathname + location.search;
  all.textContent = ro ? 'Toate categoriile' : 'Все рубрики';
  nav.prepend(all);
  for (const card of document.querySelectorAll('.maha-card, .ceegos-product')) {
    const description = card.querySelector('.maha-description, .ceegos-description');
    if (!description) continue;
    const details = document.createElement('details');
    details.className = 'gt-preview';
    const summary = document.createElement('summary');
    summary.textContent = ro ? 'Descriere' : 'Описание';
    description.before(details);
    details.append(summary,description);
    const specs = card.querySelector('.maha-specs');
    if (specs) details.append(specs);
    if (card.matches('.ceegos-product')) {
      const image = card.querySelector('.ceegos-product-image');
      const link = document.createElement('a');
      link.href = '#'+card.id;
      link.setAttribute('aria-label', (ro ? 'Detalii ' : 'Подробнее ') + card.dataset.model);
      image.before(link);
      link.append(image);
      link.addEventListener('click', () => details.open = true);
    }
  }
  if (toggle) toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
  });

  const lifts = document.getElementById('maha-lifts');
  const typeLinks = new Map();
  if (lifts) {
    const menu = document.createElement('nav');
    menu.className = 'maha-lift-types';
    menu.setAttribute('aria-label', ro ? 'Tipuri de elevatoare' : 'Типы подъёмников');
    // Both catalog languages include the same Russian subgroup metadata.
    const types = [
      ['-two', 'Двухстоечные', 'Cu două coloane', 'двухстоечные'],
      ['-four', 'Четырёхстоечные', 'Cu patru coloane', 'четырёхстоечные'],
      ['-scissor', 'Ножничные', 'Tip foarfecă', 'ножни'],
      ['-inground', 'Заглублённые', 'Îngropate', 'заглублённые'],
      ['-mobile', 'Мобильные колонны', 'Coloane mobile', 'подъёмные колонны'],
      ['', 'Все модели', 'Toate modelele', ''],
    ];
    for (const [suffix, ruLabel, roLabel, term] of types) {
      const link = document.createElement('a');
      link.href = '#' + lifts.id + suffix;
      if (suffix) link.id = lifts.id + suffix;
      link.textContent = ro ? roLabel : ruLabel;
      typeLinks.set(link.hash, {link, term});
      menu.append(link);
    }
    lifts.querySelector('.maha-title').after(menu);
  }

  const landing = document.querySelector('.hunter-page .mx-land');
  let selected;
  let liftTerm;
  function filter() {
    const words = search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const query = words.length;
    let found = false;
    for (const item of sections) {
      if (selected && item !== selected) {
        item.section.hidden = true;
        continue;
      }
      let visible = false;
      for (const {group, cards} of item.groups) {
        const excluded = liftTerm && item.section === lifts &&
          !group.querySelector('h3').dataset.ru.toLowerCase().includes(liftTerm);
        for (const {card, terms} of cards) card.hidden = excluded || !words.every(word => terms.includes(word));
        group.hidden = !cards.some(({card}) => !card.hidden);
        visible ||= !group.hidden;
      }
      item.section.hidden = !visible && !(selected && item.section === lifts);
      found ||= visible;
    }
    empty.hidden = found;
    if (info) info.hidden = Boolean(selected || query);
  }

  function selectCategory(event) {
    if (location.hash === "#hunter-adas" && landing) {
      location.replace(nav.querySelector('[data-section="hunter-adas"]').href);
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    selected = target && sections.find(item => item.link.hash === location.hash || item.section.contains(target));
    if (landing) {
      const showModels = Boolean(selected || target?.closest('#all'));
      landing.hidden = showModels;
      toggle.parentElement.hidden = !showModels;
      all.href = '#catalog';
      all.hidden = false;
      if (target === toggle.parentElement || target === landing) target.scrollIntoView({behavior:'instant'});
    }
    liftTerm = typeLinks.get(location.hash)?.term;
    for (const {link, term} of typeLinks.values()) {
      if (term === (liftTerm || '')) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    toggle.classList.toggle('gt-filter-active', Boolean(selected));
    toggle.setAttribute('aria-expanded', String(!selected));
    if (!landing) all.hidden = !selected;
    const preview = target?.querySelector(':scope > .ceegos-product-body .gt-preview');
    if (preview) preview.open = true;
    for (const item of sections) {
      if (item === selected) item.link.setAttribute('aria-current', 'true');
      else item.link.removeAttribute('aria-current');
    }
    search.value = '';
    filter();
    // The destination may have been hidden during native fragment navigation.
    if (target?.id === 'hunter-tyre' && selected) {
      const showBanner = () => {
        if (location.hash === '#hunter-tyre') window.scrollTo({top:0, behavior:'instant'});
      };
      showBanner();
      if (document.readyState !== 'complete') {
        window.addEventListener('load', () => requestAnimationFrame(showBanner), {once:true});
      }
    }
    else if (selected) (target === selected.section || liftTerm ? toggle : target).scrollIntoView({block:'start', behavior:'instant'});
    else if (event && !location.hash) window.scrollTo({top:0, behavior:'instant'});
  }

  search.closest('.hunter-search, .maha-search, .ceegos-search').hidden = false;
  search.addEventListener('input', filter);
  window.addEventListener('hashchange', selectCategory);
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash && link.hash === location.hash && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      selectCategory();
    }
  });
  selectCategory();
})();
