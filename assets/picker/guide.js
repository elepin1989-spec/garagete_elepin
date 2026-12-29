(() => {
  const root = document.querySelector('#guide');
  if (!root) return;
  const ro = document.documentElement.lang === 'ro';
  const t = (ru, rom) => ro ? rom : ru;
  const questions = root.querySelector('.questions');
  const status = root.querySelector('[role=status]');
  const results = root.querySelector('.matches');
  const actions = root.querySelector('.actions');
  const unique = values => [...new Set(values)];
  function add(parent, tag, text = '') {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  function ask(title, values, placeholder, change) {
    const label = add(questions,'label',title);
    const select = add(label,'select');
    select.add(new Option(placeholder,''));
    for (const v of values) select.add(new Option(v));
    select.onchange = () => change(select.value);
    return select;
  }
  const any = t('Без ограничений','Fără restricții');
  function clear() {
    results.replaceChildren();
    actions.replaceChildren();
    status.textContent = '';
  }
  function show(rows, key, limit = 3) {
    clear();
    status.textContent = t('Найдено моделей — ','Modele găsite — ') + rows.length +
      t('. Перед заказом уточните комплектацию и требования к монтажу.','. Verificați configurația și condițiile de instalare înainte de comandă.');
    for (const row of rows.slice(0,limit)) {
      const link = add(results,'a');
      link.href = (ro ? '/ro/' : '/') + row.id;
      if (row.image) {
        const img = add(link,'img');
        img.alt = '';
        img.loading = 'lazy';
        img.src = row.image;
      }
      add(link,'b',row.name+' →');
      if (row.kind) add(link,'small',row.kind);
      const keys = unique([key,...Object.keys(row.specs)]).filter(k=>row.specs[k]);
      for (const k of keys.slice(0,2)) add(link,'small',k+' — '+row.specs[k]);
    }
    if (limit < rows.length) {
      const more = add(actions,'button',t('Показать ещё','Mai multe modele'));
      more.onclick = () => {
        show(rows,key,limit+6);
        results.children[limit].focus({preventScroll:true});
      };
    }
    const reset = add(actions,'button',t('Начать заново','Reia selecția'));
    reset.onclick = () => {
      const first = questions.querySelector('select');
      first.value = '';
      first.onchange();
      first.focus();
    };
    if (window.GT_CONFIG?.whatsappNumber) {
      const choices = [...questions.querySelectorAll('select')].filter(s=>s.value)
        .map(s=>s.parentNode.firstChild.textContent+' '+s.value);
      const msg = [t('Здравствуйте! Помогите выбрать оборудование.','Bună ziua! Ajutați-mă să aleg echipamentul.'),
        ...choices,...rows.slice(0,3).map(r=>r.name)].join('\n');
      const link = add(actions,'a',t('Обсудить первые варианты в WhatsApp','Discută primele opțiuni pe WhatsApp'));
      link.href = 'https://wa.me/'+window.GT_CONFIG.whatsappNumber+'?text='+encodeURIComponent(msg);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
  function refine(rows) {
    while (questions.children.length > 2) questions.lastChild.remove();
    const keys = unique(rows.flatMap(r=>Object.keys(r.specs)));
    // Only compare single numeric ratings in known units. Never sum column loads.
    const ratings = [
      ['Грузоподъёмность','Грузоподъёмность (CE)','Capacitate de ridicare','Capacitate de ridicare (CE)','Грузоподъёмность RX45 / RX45L','Capacitate de ridicare RX45 / RX45L','Максимальная масса автомобиля','Masa maximă a vehiculului'],
      ['Производительность','Debit'],
      ['Максимальная масса колеса','Masa maximă a roții']
    ];
    for (const names of ratings) {
      const value = r => {
        const key = names.find(k=>r.specs[k]);
        const match = key && r.specs[key].replace(/(\d)\s(?=\d{3}\s)/g,'$1').match(/^(\d+(?:[.,]\d+)?)\s*(т|t|kg|кг|л\/мин|l\/min)$/);
        if (!match) return null;
        return Number(match[1].replace(',','.')) * (/^[тt]$/.test(match[2]) ? 1000 : 1);
      };
      const options = unique(rows.map(value).filter(Boolean)).sort((a,b)=>a-b);
      if (options.length < 2) continue;
      const unit = names === ratings[1] ? t(' л/мин',' l/min') : t(' кг',' kg');
      const title = [t('Грузоподъёмность от','Capacitate minimă'),t('Производительность от','Debit minim'),t('Масса колеса до','Masa roții până la')][ratings.indexOf(names)];
      ask(title,options.map(n=>n+unit),any,v=>{
        const matches = v ? rows.filter(r=>value(r)>=parseFloat(v)).sort((a,b)=>value(a)-value(b)) : rows;
        show(matches,names.find(k=>matches[0].specs[k]));
      });
      show(rows,names.find(k=>keys.includes(k)));
      return;
    }
    const options = k => unique(rows.map(r=>r.specs[k]).filter(Boolean));
    const key = keys.filter(k=>options(k).length>1 && options(k).every(v=>v.length<65))
      .sort((a,b)=>rows.filter(r=>r.specs[b]).length-rows.filter(r=>r.specs[a]).length)[0];
    if (key) ask(key,options(key),any,v=>show(rows.filter(r=>!v||r.specs[key]===v),key));
    show(rows,key);
  }
  function start(data) {
    const all = Object.entries(data).map(([id,row])=>({...row,id,brand:id.split('/')[0].toUpperCase().replace(/^WELDING.*/,'CEEGOS')}));
    ask(t('Что вам нужно?','Ce echipament căutați?'),unique(all.map(r=>r.task)),t('Выберите категорию','Alegeți categoria'),task=>{
      clear();
      while (questions.children.length>1) questions.lastChild.remove();
      if (!task) return;
      const rows = all.filter(r=>r.task===task);
      const types = unique(rows.map(r=>r.kind).filter(Boolean));
      const byType = types.length>1;
      const values = byType ? types : unique(rows.map(r=>r.brand));
      if (values.length>1) {
        ask(byType ? t('Тип оборудования','Tip de echipament') : t('Производитель','Producător'),values,any,
          v=>refine(rows.filter(r=>!v||(byType?r.kind:r.brand)===v)));
      }
      refine(rows);
    });
  }
  let loading = false;
  root.hidden = false;
  root.ontoggle = async () => {
    if (!root.open || loading || questions.children.length) return;
    loading = true;
    status.textContent = t('Загружаем каталог…','Se încarcă catalogul…');
    try {
      const response = await fetch('/assets/picker/'+(ro?'ro':'ru')+'.json');
      if (!response.ok) throw Error();
      start(await response.json());
      status.textContent = '';
    } catch {
      status.textContent = t('Закройте и откройте подбор для повторной загрузки.','Închideți și redeschideți selecția pentru a reîncerca.');
    } finally { loading = false; }
  };
})();
