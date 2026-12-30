const favoriteQty=new Map();
export function showQuote(items,t,base,basket){
  const quantities=basket?new Map(basket.entries):favoriteQty;
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'open'});
  const get=s=>root.querySelector(s);
  const title=t('Запросить коммерческое предложение','Solicită o ofertă comercială');
  const fields=[
    [t('Имя','Nume'),'name',t('Ваше имя','Numele dvs.')],
    [t('Телефон','Telefon'),'tel','+373 __ ___ ___'],
    [t('Компания','Companie'),'organization',t('Необязательно','Opțional')],
    [t('Город','Oraș'),'address-level2',t('Кишинёв','Chișinău')]
  ];
  root.innerHTML=`<style>
    *{box-sizing:border-box}
    dialog{width:min(1020px,96vw);max-width:96vw;max-height:94dvh;padding:30px;background:#1b1e21;color:white;border:1px solid #494d51;border-radius:18px;font:16px/1.4 Arial;overscroll-behavior:contain}
    dialog::backdrop{background:#08090bed}
    header,article,.qty{display:flex;align-items:center;justify-content:space-between}
    header{font:bold 12px Arial;letter-spacing:2px;color:#ff862e}
    h2{font-size:clamp(24px,3vw,34px);letter-spacing:-.04em;margin:4px 0}
    p,small{color:#bfc3ca;font-size:14px;margin:6px 0}
    main{display:grid;grid-template-columns:1.35fr 1fr;gap:30px;margin-top:24px;align-items:start}
    form{background:#262a2e;padding:22px;border-radius:14px}
    label{display:block;margin:14px 0 5px;font-size:14px}
    input,button{border:1px solid #575c60;color:white;border-radius:8px;background:transparent;padding:12px;min-height:44px;font:bold 15px Arial;cursor:pointer}
    input{background:#181b1f;font:16px Arial;cursor:text}
    input::placeholder{color:#a4aab1}
    input,form button,#pdf{width:100%}
    button:hover{border-color:#ff812e}
    button:disabled{opacity:.55}
    form button,#pdf{margin-top:20px;padding:15px}
    form button{background:#ff812e;color:#111;border:0}
    article{gap:14px;border-bottom:1px solid #46494d;padding:18px 0}
    img{object-fit:contain;background:white;border-radius:7px;width:92px;height:80px}
    article div:first-of-type{flex:1;overflow-wrap:anywhere}
    .qty{border:1px solid #565b60;border-radius:8px}
    .qty button,header button{border:0;font-size:21px;width:44px;padding:0}
    output{min-width:24px;text-align:center}
    @media(max-width:780px){dialog{padding:14px}main{grid-template-columns:100%;gap:16px}article{flex-wrap:wrap;gap:8px}img{width:62px;height:60px}form{padding:14px}.qty{margin-left:auto}article div:first-of-type{min-width:130px}}
  </style><dialog aria-labelledby="heading">
  <header>GARAGETECH / ${basket?t('КОРЗИНА','COȘ'):t('ИЗБРАННОЕ','FAVORITE')}<button aria-label="${t('Закрыть','Închide')}">×</button></header>
  <h2 id="heading">${title}</h2><p>${t('Проверьте количество и укажите, как с вами связаться.','Verificați cantitățile și completați datele de contact.')}</p>
  <main><section><b>${t('Оборудование','Echipamente')} · ${items.length}</b><div id="rows"></div>
  <button id="pdf">↓ &nbsp; ${t('Скачать подборку в PDF','Descarcă selecția în PDF')}</button><p role="status"></p></section>
  <form><b>${t('Контактные данные','Date de contact')}</b>
  ${fields.map(([label,key,placeholder],i)=>`<label for="${key}">${label}${i<2?' *':''}</label><input id="${key}" autocomplete="${key}" type="${i===1?'tel':'text'}" placeholder="${placeholder}" maxlength="${i===1?24:80}" ${i<2?'required':''}>`).join('')}
  <button>${t('Перейти в WhatsApp','Deschide WhatsApp')} →</button>
  <p>${t('В WhatsApp откроется готовый запрос. Проверьте его и нажмите «Отправить».','Verificați mesajul în WhatsApp și apăsați „Trimite”.')}</p></form></main></dialog>`;
  document.body.append(host);
  const dialog=get('dialog');
  get('header button').onclick=()=>dialog.close();
  dialog.onclose=()=>host.remove();
  const count=id=>quantities.get(id)||1;
  const selection=()=>items.map(i=>[i.id,count(i.id)]);
  const source=basket?'cart':'saved';
  for(const item of items){
    if(item.id==='hunter/hawkeye-elite.html')item.image='/assets/hunter/elite/mobile.webp';
    const row=document.createElement('article');
    row.innerHTML='<img alt=""><div><small></small><br><b></b></div><div class="qty"><button>−</button><output></output><button>+</button></div>';
    row.querySelector('img').src=item.image;
    row.querySelector('small').textContent=item.kind||item.task;
    row.querySelector('b').textContent=item.name;
    const [minus,plus]=row.querySelectorAll('button');
    function update(delta){
      const n=count(item.id)+delta;
      quantities.set(item.id,n);
      if(delta&&basket)basket.setQty(item.id,n,'quote');
      row.querySelector('output').value=n;
      minus.disabled=n<=1;plus.disabled=n>=999;
    }
    minus.ariaLabel=t('Уменьшить','Scade')+' '+item.name;
    plus.ariaLabel=t('Увеличить','Adaugă')+' '+item.name;
    minus.onclick=()=>update(-1);plus.onclick=()=>update(1);
    update(0);get('#rows').append(row);
  }
  const phone=get('#tel'),name=get('#name');
  phone.oninput=()=>phone.setCustomValidity(/^\+?[\d ().-]+$/.test(phone.value)&&/^\d{7,15}$/.test(phone.value.replace(/\D/g,''))?'':t('Проверьте номер телефона','Verificați numărul de telefon'));
  name.oninput=()=>name.setCustomValidity(name.value.trim()?'':t('Введите имя','Introduceți numele'));
  const unit=t('шт.','buc.');
  get('form').onsubmit=e=>{
    e.preventDefault();
    const lines=[t('Здравствуйте! Прошу сообщить цены и сроки поставки.','Bună ziua! Doresc prețurile și termenele de livrare.'),
      ...items.map(i=>i.name+' × '+count(i.id)+' '+unit)];
    for(const [label,key] of fields){
      const value=get('#'+key).value.trim();
      if(value)lines.push(label+': '+value);
    }
    window.gtEquipment?.('quote_whatsapp_open',selection(),source);
    window.open('https://wa.me/37378222266?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer');
  };
  const pdf=get('#pdf'),status=get('[role=status]');
  pdf.onclick=async()=>{
    pdf.disabled=true;
    status.textContent=t('Готовим PDF…','Generăm PDF…');
    try{
      const {download}=await import('./selection.js');
      const snapshot=selection();
      await download(items.map(i=>({...i,qty:count(i.id)+' '+unit})),get('#address-level2').value.trim(),t,base);
      window.gtEquipment?.('selection_pdf_download',snapshot,source);
      status.textContent='';
    }catch{
      status.textContent=t('Не удалось создать PDF. Повторите попытку.','PDF-ul nu a putut fi creat. Încercați din nou.');
    }finally{pdf.disabled=false}
  };
  dialog.showModal();
  window.gtEquipment?.('quote_form_open',selection(),source);
}
