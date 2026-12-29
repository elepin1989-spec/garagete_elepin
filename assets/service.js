(() => {
  const form = document.querySelector('#request form');
  const service = form.querySelector('select');
  const cards = [...document.querySelectorAll('[data-kind]')];
  const ro = document.documentElement.lang === 'ro';
  function hint() {
    document.getElementById('hint').textContent =
      cards[service.selectedIndex - 1]?.querySelector('p').textContent || '';
  }
  cards.forEach(card => card.addEventListener('click', () => {
    service.selectedIndex = Number(card.dataset.kind) + 1;
    hint();
    service.focus({preventScroll:true});
  }));
  service.addEventListener('change',hint);
  form.addEventListener('input',event => event.target.setCustomValidity(''));
  form.addEventListener('submit',event => {
    event.preventDefault();
    const lines = [ro ? 'Bună ziua! Am nevoie de asistență.' : 'Здравствуйте! Нужна помощь сервисной службы.'];
    for (const field of form.querySelectorAll('select,input,textarea')) {
      if (!field.value.trim()) {
        field.setCustomValidity(ro ? 'Completați câmpul.' : 'Заполните поле.');
        field.reportValidity();
        return;
      }
      lines.push(field.labels[0].firstChild.textContent + ' — ' + field.value.trim());
    }
    window.open('https://wa.me/' + window.GT_CONFIG.whatsappNumber +
      '?text=' + encodeURIComponent(lines.join('\n')), '_blank','noopener,noreferrer');
  });
  hint();
  if (window.GT_CONFIG?.whatsappNumber) form.hidden = false;
})();
