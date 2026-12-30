(() => {
  const host = document.querySelector('header');
  if (!host?.attachShadow) return;
  const ro = document.documentElement.lang === 'ro';
  const t = (ru, romanian) => ro ? romanian : ru;
  const language = t('RO','RU');
  const original = [...host.querySelectorAll('a')].find(a => a.textContent.trim().toUpperCase() === language);
  if (!original) return;
  const base = t('/', '/ro/');
  const home = base+'index.html';
  const brands = [
    ['Hunter','Сход-развал и ADAS','Geometrie roți și ADAS'],
    ['MAHA','Диагностика и техосмотр','Diagnosticare și ITP'],
    ['CEEGOS','Автоподъёмники','Elevatoare auto'],
    ['Trommelberg','Шиномонтаж и балансировка','Vulcanizare și echilibrare'],
    ['MZB','Воздушные компрессоры','Compresoare de aer'],
    ['YOKISTAR','Малярное оборудование','Echipamente de vopsitorie']
  ];
  const equipment = [
    ['hunter.html#hunter-alignment','Сход-развал','Geometrie roți'],
    ['hunter/ultimate-adas.html','Система ADAS','Sistem ADAS'],
    ['index.html#lift-brands','Автоподъёмники','Elevatoare auto'],
    ['index.html#tyre-brands','Шиномонтаж','Vulcanizare'],
    ['index.html#balance-brands','Балансировка','Echilibrare'],
    ['hunter.html#hunter-inspection','Проверка автомобилей','Inspecție auto'],
    ['maha.html#maha-brakes','Тормозные стенды','Standuri de frânare'],
    ['maha.html#maha-inspection','Диагностика','Diagnosticare'],
    ['maha.html#maha-performance','Измерение мощности','Măsurarea puterii'],
    ['maha.html#maha-emissions','Контроль выбросов','Analiza emisiilor'],
    ['maha.html#maha-headlights','Проверка фар','Verificarea farurilor'],
    ['mzb.html','Компрессоры','Compresoare'],
    ['yokistar.html#booths','Окрасочные камеры','Cabine de vopsire'],
    ['yokistar.html#prep','Зоны подготовки','Zone de pregătire'],
    ['yokistar.html#dryers','Инфракрасные сушки','Uscătoare cu infraroșu'],
    ['index.html#equipment','Весь каталог','Tot catalogul']
  ];
  const section = (id,label,links) => `
    <div class="section">
      <button aria-controls="${id}" aria-expanded="false">${label}</button>
      <div class="panel" id="${id}" hidden>${links}</div>
    </div>`;
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
  :host{all:initial!important;display:block!important;position:sticky!important;top:0!important;z-index:1000!important}
  :host([data-menu-open]){z-index:2147483647!important}
  *{box-sizing:border-box}
  .bar{height:82px;display:flex;align-items:center;gap:22px;padding:0 5%;color:white;background:#101214;font:bold 17px Arial,sans-serif;border-bottom:1px solid #303337}
  a,button{color:inherit;text-decoration:none;background:none;border:none;padding:0;font:inherit;cursor:pointer}
  :focus-visible{outline:2px solid #ff812e;outline-offset:-2px}
  .logo{font:bold 34px/.96 Arial;letter-spacing:-2px;position:relative;padding-left:20px}
  .logo:before{content:'';background:#ff791d;position:absolute;left:5px;top:3px;width:9px;height:25px;transform:skew(-20deg)}
  .logo small{display:block;font:bold 9px Arial;letter-spacing:4px;margin-top:6px}
  nav{display:flex;align-items:center;gap:clamp(18px,2vw,48px);margin:auto;height:100%}
  .section,.section button{height:100%}
  .section button{border-bottom:3px solid transparent}
  button:after{content:'';display:inline-block;width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:translateY(-3px) rotate(45deg);margin-left:10px}
  button[aria-expanded=true],nav>a:hover{color:#ff812e;border-color:#ff812e}
  button[aria-expanded=true]:after{transform:translateY(2px) rotate(225deg)}
  .panel{position:absolute;top:100%;left:50%;transform:translateX(-50%);width:min(948px,94vw);background:#181b1e;padding:18px;border:1px solid #383b3e;border-radius:0 0 16px 16px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-height:calc(100dvh - 90px);overflow:auto;box-shadow:0 25px 55px #0007}
  .panel a{background:#24272a;padding:16px 18px;border:1px solid #383b3e;border-radius:9px;font-size:16px}
  #brands a{padding-block:22px}
  .panel a:hover{border-color:#ff812e}
  .panel a:before{content:'→';float:right;color:#ff812e;font:22px/1 Arial}
  b{font:italic 1000 23px Arial;letter-spacing:-1px}
  .panel small{display:block;color:#c1c6cb;font:15px Arial;margin-top:9px}
  .call{display:flex;align-items:center;gap:10px;color:#ff812e}
  .lang{border:1px solid #686868;padding:10px;border-radius:50%;font-size:14px}
  .mobile,[hidden]{display:none!important}
  .shade{position:fixed;inset:82px 0 0;background:#07090b70;z-index:-1}
  @media(max-width:1240px){
    .bar{height:68px;gap:14px}
    .logo{font-size:24px;padding-left:15px;letter-spacing:-1.5px}
    .logo small{font-size:7px;letter-spacing:3px}
    .logo:before{width:6px;height:18px}
    .call{margin-left:auto;min-height:44px}
    .lang{font-size:12px}
    .mobile{display:block!important}
    .toggle{order:5;font:28px Arial;width:32px;height:44px}
    .toggle:after,.call span,.panel small,nav{display:none}
    nav.open{display:block;position:absolute;top:100%;left:0;width:100%;height:auto;max-height:calc(100dvh - 68px);overflow:auto;overscroll-behavior:contain;background:#181b1e;padding:0 5% 25px}
    .section{height:auto}
    .section button,nav>a{display:block;width:100%;text-align:left;padding:19px 0;border-bottom:1px solid #393c40!important}
    .section button:after,nav>a:after{content:'＋';float:right;transform:none!important;border:0;width:auto;height:auto;font:20px/1 Arial}
    .section button[aria-expanded=true]:after{content:'−'}
    nav>a:after{content:'→'}
    .panel{position:static;transform:none;width:100%;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px 0 15px;border:0;border-bottom:1px solid #393c40;box-shadow:none;max-height:none;border-radius:0}
    .panel a,#brands a{padding:18px 9px;font-size:14px;overflow-wrap:anywhere}
    .panel a:before{font-size:16px}
    b{font-size:clamp(12px,3.8vw,18px);letter-spacing:-.7px}
    .btn{margin-top:22px;background:#ff812e;color:#111;text-align:center;padding:16px 4px;border-radius:8px;font-size:16px}
    .btn:after{display:none}
    .wa{margin-top:10px;background:none;color:white;border:1px solid #62676a!important}
    .shade{top:68px}
  }
  @media(max-width:1240px){
    .bar .call,.bar .lang,.bar .saved,.bar .toggle{
      min-width:44px;min-height:44px;justify-content:center
    }
    .bar .lang{display:grid;place-items:center;width:44px;height:44px;padding:0;font-size:14px}
    .bar .saved{font-size:14px;gap:2px}
    .bar .logo{display:flex;flex-direction:column;justify-content:center;min-height:44px}
    .bar .logo:before{top:calc(50% - 13px)}
    #brands b{font-size:clamp(14px,3.7vw,18px)}
  }
  @media(max-width:370px){.bar.bar{gap:2px;padding:0 2%}}
  </style>
  <div class="bar">
    <a class="logo" href="${home}#top">GarageTech<small>MOLDOVA</small></a>
    <button class="mobile toggle" aria-label="${t('Меню','Meniu')}" aria-controls="menu" aria-expanded="false">☰</button>
    <nav id="menu">
      ${section('equipment',t('Оборудование','Echipamente'),equipment.map(([url,ru,rom])=>`<a href="${base+url}">${t(ru,rom)}</a>`).join(''))}
      ${section('brands',t('Бренды','Mărci'),brands.map(([name,ru,rom])=>`<a href="${base+name.toLowerCase()}.html"><b>${name.toUpperCase()}</b><small>${t(ru,rom)}</small></a>`).join(''))}
      <a href="${base}service.html">${t("Сервис","Service")}</a>
      <a href="${home}#projects">${t("Проекты","Proiecte")}</a>
      <a class="mobile" href="${home}#roi">${t('Рассчитать окупаемость','Calculează amortizarea')}</a>
      <a href="${home}#visit">${t('Как нас найти','Cum ne găsești')}</a>
      <a class="mobile btn" href="tel:+37378222266">${t('Позвонить','Sună')} +373 78 2222 66</a>
      <a class="mobile btn wa" href="https://wa.me/37378222266">${t('Написать в WhatsApp','Scrie pe WhatsApp')}</a>
    </nav>
    <a class="call" href="tel:+37378222266" aria-label="+373 78 2222 66"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h5l2 5-3 2q2 5 7 7l2-3 5 2v5Q4 21 3 3Z"/></svg><span>+373 78 2222 66</span></a>
    <a class="lang" hreflang="${language.toLowerCase()}">${language}</a>
    <div class="shade" hidden></div>
  </div>`;
  const get = selector => root.querySelector(selector);
  const nav = get('nav'), toggle = get('.toggle'), lang = get('.lang');
  const mobile = matchMedia('(max-width:1240px)');
  const buttons = [...root.querySelectorAll('.section button')];
  const sync = () => {
    const url = new URL(original.href);
    url.search = location.search;
    url.hash = location.hash;
    lang.href = url.href;
  };
  sync();
  addEventListener('hashchange', sync);
  addEventListener("popstate",sync);
  lang.addEventListener('click', () => {
    sync();
    try {localStorage.setItem('garagetech-language',language.toLowerCase())} catch {}
  });
  function show(active, open = mobile.matches && !!active) {
    host.toggleAttribute("data-menu-open",open || !!active);
    nav.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent = open ? '×' : '☰';
    get('.shade').hidden = !active && !open;
    for (const button of buttons) {
      button.setAttribute('aria-expanded',String(button === active));
      button.nextElementSibling.hidden = button !== active;
    }
  }
  const close = () => show(null);
  toggle.onclick = () => show(null,!nav.classList.contains('open'));
  for (const button of buttons) {
    button.onclick = event => show(button.nextElementSibling.hidden || (!mobile.matches && event.detail) ? button : null,mobile.matches);
    button.onpointerenter = event => {
      if (!mobile.matches && event.pointerType === 'mouse') show(button);
    };
  }
  get('.shade').onclick = close;
  get('.shade').onpointerenter = () => {if (!mobile.matches) close()};
  nav.onpointerleave = event => {if (!mobile.matches && event.pointerType==='mouse') close()};
  root.addEventListener('click',event => {if(event.target.closest('a')) close()});
  root.addEventListener('keydown',event => {
    if(event.key==='Escape'){
      const trigger = mobile.matches ? toggle : buttons.find(b=>!b.nextElementSibling.hidden);
      close();
      trigger?.focus();
    }
  });
  host.addEventListener('focusout',()=>queueMicrotask(()=>{if(!root.activeElement) close()}));
  document.addEventListener('pointerdown',event=>{if(!event.composedPath().includes(host)) close()});
  mobile.addEventListener('change',close);
  addEventListener('pageshow',close);
})();
