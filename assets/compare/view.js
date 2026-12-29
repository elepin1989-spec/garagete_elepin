(() => {
  const script = document.currentScript;
  const [file,brand] = location.pathname.split('/').reverse();
  const ro = document.documentElement.lang === 'ro';
  const t = (ru,rom) => ro ? rom : ru;
  const host = document.createElement('div');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
  :host{display:block;margin:16px 0;text-align:left;font:16px/1.4 Arial;letter-spacing:normal;text-transform:none;color:white}
  *{box-sizing:border-box}
  button,a,select{font:bold 16px Arial;cursor:pointer;color:#fff;background:#26292c;border:1px solid #616469;border-radius:8px;padding:12px 16px;text-decoration:none}
  button:hover,a:hover{border-color:#ff812e}
  .launch{display:inline-flex;align-items:center;gap:10px}
  svg{stroke:#ff812e;fill:none;stroke-width:2}
  dialog{color:white;background:#181b1e;border:1px solid #44494c;border-radius:16px;width:min(94vw,950px);padding:0;max-height:90dvh;overscroll-behavior:contain}
  dialog::backdrop{background:#000b}
  .top{position:sticky;top:0;padding:20px;background:#181b1e;border-bottom:1px solid #47494b}
  .row{display:flex;align-items:center;justify-content:space-between;gap:12px}
  h2{font:bold clamp(20px,3vw,30px) Arial;letter-spacing:-.04em;margin:0}
  .close{font-size:24px;padding:6px 12px}
  .pair{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:center;margin:14px 0;font-size:18px;overflow-wrap:anywhere}
  select{width:100%;min-width:0;color:#ff953e}
  label{cursor:pointer;font-size:15px}
  input{accent-color:#ff812e;vertical-align:middle;width:18px;height:18px;margin:0 8px 0 0}
  dl{margin:0}
  dl>div{padding:15px 20px;border-bottom:1px solid #393d40}
  dl>div:nth-child(odd){background:#222528}
  dt{font-size:14px;color:#c2c9cf;overflow-wrap:anywhere}
  dd{margin:7px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:14px;overflow-wrap:anywhere}
  .bottom{padding:20px;flex-wrap:wrap}
  .quote{background:#ff812e;color:#101214;border-color:#ff812e}
  p{margin:16px 20px;color:#c2c9cf}
  @media(max-width:600px){
    .top,dl>div,.bottom{padding:12px}
    .pair,dd{font-size:15px;gap:10px}
    select{padding:10px 3px;font-size:14px}
    .bottom a{width:100%;text-align:center}
  }
  </style>
  <button type="button" class="launch" aria-haspopup="dialog"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h7v16H3zM14 4h7v16h-7z"/></svg>${t('Сравнить модели','Compară modelele')}</button>
  <dialog aria-labelledby="heading">
    <div class="top">
      <div class="row"><h2 id="heading">${t('Сравнение моделей','Compararea modelelor')}</h2><button class="close" aria-label="${t('Закрыть','Închide')}">×</button></div>
      <div class="pair"><strong></strong><select aria-label="${t('Вторая модель','Al doilea model')}"></select></div>
      <label><input type="checkbox">${t('Только отличия','Doar diferențele')}</label>
    </div>
    <dl></dl>
    <p role="status"></p>
    <div class="row bottom"><a class="other"></a><a class="quote" target="_blank" rel="noopener">${t('Запросить цены в WhatsApp','Cere prețuri pe WhatsApp')} →</a></div>
  </dialog>`;
  const find = s => root.querySelector(s);
  const modal = find('dialog'), select = find('select'), filter = find('input');
  function render() {
    const [name,left] = group[file], [other,right] = group[select.value];
    const list = find('dl');
    list.replaceChildren();
    for (const key of new Set([...Object.keys(left),...Object.keys(right)])) {
      if (filter.checked && left[key] === right[key]) continue;
      const row = document.createElement('div');
      const title = document.createElement('dt');
      title.textContent = key;
      const values = document.createElement('dd');
      for (const value of [left[key],right[key]]) {
        const cell = document.createElement('span');
        cell.textContent = value || '—';
        values.append(cell);
      }
      row.append(title,values);
      list.append(row);
    }
    find('p').textContent = list.childElementCount
      ? t('— нет данных в каталоге','— date indisponibile în catalog')
      : t('Указанные характеристики совпадают.','Caracteristicile indicate sunt identice.');
    find('.other').href = select.value;
    find('.other').textContent = t('Открыть ','Vezi ') + other + ' →';
    const message = t('Здравствуйте! Прошу сообщить цены и сроки поставки для моделей ', 'Bună ziua! Doresc prețurile și termenele de livrare pentru modelele ');
    find('.quote').href = 'https://wa.me/37378222266?text=' + encodeURIComponent(message + brand.toUpperCase() + ': ' + name + t(' и ',' și ') + other);
    modal.scrollTop = 0;
  }
  let group;
  select.onchange = filter.onchange = render;
  find('.close').onclick = () => modal.close();
  modal.addEventListener('click', e => {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  });
  find('.launch').onclick = () => { render(); modal.showModal(); };
  fetch(new URL(brand+'-'+document.documentElement.lang+'.json',script.src))
    .then(response => response.json()).then(groups => {
      group = groups;
      if (!group[file]) return;
      find('strong').textContent = group[file][0];
      const options = group[file][2];
      for (const key of options) select.add(new Option(group[key][0],key));
      document.querySelector('h1').after(host);
    }).catch(error => console.warn('Comparison unavailable',error));
})();
