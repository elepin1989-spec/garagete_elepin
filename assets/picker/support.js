const paths=[
  "M12 2 3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6",
  "M2 17V5h12v12H8M14 9h5l3 4v4h-1M14 17h2M8 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  "M14 3a6 6 0 0 0-5 8L2 18l4 4 7-7a6 6 0 0 0 8-7l-4 4-4-1-1-4 4-4Z",
  "M1 9l11-6 11 6-11 6Z M5 12v6q7 5 14 0v-6M23 9v8",
  "M2 13v-2a10 10 0 0 1 20 0v5q0 5-8 5M2 11h4v7H4q-2 0-2-2ZM22 11h-4v7h3M11 21h3",
  "M2 7l10-5 10 5v11l-10 5-10-5ZM2 7l10 5 10-5M12 12v11M7 4.5l10 5v4"
];

export function addSupport(path,t){
  const welding=path==='welding.html';
  const intro=document.querySelector(welding?'main .grid':'main .xl-hero,main .maha-detail-intro,main .yk-lead,main .intro');
  const specs=document.querySelector('main.product h2');
  const host=document.createElement('gt-support');
  if(path.startsWith('ceegos/'))host.style.marginInline='6%';
  if(intro)intro.after(host);
  else if(specs)specs.before(host);
  else return;

  const elite=path==='hunter/hawkeye-elite.html';
  const software=path==='hunter/hunternet.html';
  const model=welding?t('сварочные аппараты CEEGOS','aparate de sudură CEEGOS'):
    document.querySelector('main h1').textContent.trim().replace(/\s+/g,' ');
  const query=welding?t('Здравствуйте! Какие условия гарантии и сервиса действуют для сварочных аппаратов CEEGOS?','Bună ziua! Ce condiții de garanție și service oferiți pentru aparatele de sudură CEEGOS?'):
    software?t('Здравствуйте! Как подключить HunterNet и получить поддержку?','Bună ziua! Cum pot activa HunterNet și obține asistență?'):
    t('Здравствуйте! Какие условия гарантии и услуги предусмотрены для модели ','Bună ziua! Ce condiții de garanție și servicii sunt disponibile pentru modelul ')+model+'?';
  const message=query+' '+location.origin+location.pathname;
  const cards=[
    [t('Гарантия','Garanție'),t('Проверка по документам','Verificare pe baza documentelor')],
    [t('Доставка','Livrare'),t('По Молдове','În Republica Moldova')],
    [t('Монтаж','Montaj'),t('Установка и запуск','Instalare și punere în funcțiune')],
    [t('Обучение','Instruire'),elite?t('Работа с WinAlign®','Utilizarea WinAlign®'):t('Для мастеров СТО','Pentru mecanici')],
    [t('Обслуживание','Service'),t('Диагностика и ремонт','Diagnosticare și reparații')],
    [t('Запчасти','Piese de schimb'),t('Подбор по модели','Selecție după model')]
  ];
  if(software){
    cards[0]=[t('Подключение','Conectare'),t('Условия доступа','Condiții de acces')];
    cards[4]=[t('Поддержка','Asistență'),t('Вопросы по программе','Întrebări despre program')];
  }
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    :host{display:block;container-type:inline-size;min-width:0;margin:24px 0 34px;text-align:left;color:white;font:16px/1.35 Arial,sans-serif;letter-spacing:normal;text-transform:none}
    h2{font-size:clamp(23px,3cqw,32px);letter-spacing:-.04em;margin:0 0 16px}
    ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0;padding:0;background:#414448;gap:1px;border:1px solid #414448;border-radius:13px;overflow:hidden}
    li{background:#24272a;display:flex;align-items:center;gap:17px;padding:22px 2cqw;font-size:clamp(16px,1.65cqw,19px);overflow-wrap:anywhere}
    svg{flex:none;color:#ff852e;width:32px;height:32px}
    small{display:block;font-size:15px;color:#bbc2ca;margin-top:5px}
    footer{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:10px;gap:4px 16px;color:#c6cbd0;font-size:15px}
    a{display:inline-flex;align-items:center;min-height:44px;color:#ff903e;text-decoration:none;font-weight:bold}
    .service{background:#ff8024;color:#101214;padding:0 16px;border-radius:7px}
    a:hover,a:focus-visible{text-decoration:underline}
    @container(max-width:820px){ul{grid-template-columns:repeat(2,minmax(0,1fr))}li{padding:16px;gap:10px}}
    @container(max-width:550px){li{display:block;padding:14px 10px;font-size:15px}svg{display:block;width:24px;height:24px;margin-bottom:8px}small{font-size:13px}footer{font-size:14px;margin-top:14px}}
    @container(max-width:275px){ul{grid-template-columns:1fr}}
  </style>
  <section aria-labelledby="support-title"><h2 id="support-title">${software?t('Подключение и поддержка','Conectare și asistență'):t('Гарантия и сервис','Garanție și service')}</h2>
  <ul>${(software?[0,3,4]:[0,1,2,3,4,5]).map(i=>`<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="${paths[i]}"/></svg><div><b>${cards[i][0]}</b><small>${cards[i][1]}</small></div></li>`).join('')}</ul>
  <footer>${t('Уточните, какие услуги входят в стоимость вашей комплектации.','Aflați ce servicii sunt incluse în prețul configurației alese.')}
  <a target="_blank" rel="noopener" href="https://wa.me/37378222266?text=${encodeURIComponent(message)}">${t('Уточнить условия','Solicită detalii')}　→</a>
  <a class="service" href="${t('/','/ro/')}service.html${welding?'':'?product='+encodeURIComponent(path)}#request">${t('Заявка в сервис','Solicită service')} →</a></footer></section>`;
}
