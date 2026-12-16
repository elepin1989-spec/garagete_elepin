(() => {
  const form = document.querySelector('#gt-search');
  const input = form.querySelector('input');
  const results = document.querySelector('#gt-results');
  const ro = document.documentElement.lang === 'ro';
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ё/g,'е').replace(/[^\p{L}\p{N}]/gu,'');
  function show() {
    const words = input.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    results.replaceChildren();
    results.hidden = !words.length;
    if (!words.length) return;
    const matches = window.gtCatalog.filter(([name, url]) => {
      const aliases = !ro && url === 'hunter.html#hunter-balance' ? ' балансировка балансировки' : '';
      const terms = normalize(name + aliases);
      return words.every(word => terms.includes(word));
    });
    for (const [name, url] of matches) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = name;
      results.append(link);
    }
    if (!matches.length) results.textContent = ro ? 'Niciun rezultat. Încearcă alt model.' : 'Ничего не найдено. Попробуйте другую модель.';
  }
  input.addEventListener('input', show);
  input.addEventListener('focus', show);
  form.addEventListener('submit', event => {
    event.preventDefault();
    show();
    const first = results.querySelector('a');
    if (first) first.focus(); else input.focus();
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Escape') { input.focus(); results.hidden = true; }
  });
  form.addEventListener('focusout', event => {
    if (!form.contains(event.relatedTarget)) results.hidden = true;
  });
})();
