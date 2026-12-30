(() => {
  const lang = document.documentElement.lang;
  const t = (ru,ro) => lang==='ro' ? ro : ru;
  const base = t('/','/ro/');
  const path = location.pathname.slice(base.length);
  const key = 'gt-saved-v1';
  const nav = document.querySelector('header')?.shadowRoot;
  if (!nav) return;
  const title = t('Избранное','Favorite');
  const pick = t('Подобрать оборудование','Alege echipamentul');
  const wrapper = document.createElement('div');
  document.body.append(wrapper);
  const root = wrapper.attachShadow({mode:'open'});
  const get = s => root.querySelector(s);
  root.innerHTML = `<style>
    *{box-sizing:border-box}
    dialog{width:min(900px,96vw);max-height:92dvh;padding:0;background:#191b1d;border:1px solid #46494b;border-radius:15px;color:white;font:16px/1.45 Arial;overscroll-behavior:contain}
    dialog::backdrop{background:#000b}
    .top,.row,.actions{display:flex;align-items:center;gap:14px;padding:16px 22px}
    .top,.actions{position:sticky;background:#191b1d;z-index:1;justify-content:space-between}
    .top{top:0;border-bottom:1px solid #414448}
    h2{font:bold clamp(20px,3vw,30px) Arial;margin:0;letter-spacing:-.04em}
    button,input,select,.quote{border-radius:7px;color:white;font:600 16px Arial;background:#282b2e;padding:12px;border:1px solid #52565a;min-width:0}
    select,input{width:100%;margin-top:6px;font-weight:400}
    button,select,.quote{cursor:pointer}
    button:hover,a:hover{border-color:#ff812e;color:#ff923e}
    .filters{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:18px 22px 0}
    label,p,small{color:#cbd0d5;font-size:14px}
    p{margin:14px 22px}
    .row{border-top:1px solid #373a3e;background:#212427}
    img{width:92px;height:72px;background:white;object-fit:contain;border-radius:6px}
    .info{flex:1;min-width:0;overflow-wrap:anywhere}
    a{color:white;text-decoration:none;font-weight:bold}
    small{display:block;margin-top:4px}
    button[aria-pressed=true]{color:#ff923e;border-color:#ff812e}
    .actions{bottom:0;border-top:1px solid #414448;flex-wrap:wrap}
    .quote,.quote:hover{background:#ff812e;color:#101214;text-align:center}
    [hidden]{display:none!important}
    @media(max-width:600px){
      .top,.row,.actions,.filters{padding:12px;gap:8px}
      .filters{grid-template-columns:100%}
      img{width:61px;height:60px}
      .row button{padding:10px}
      .actions>*{width:100%}
      .row{font-size:15px}
      .top button{padding:10px}
    }
  </style>
  <dialog aria-labelledby="caption">
    <div class="top"><h2 id="caption"></h2><button aria-label="${t('Закрыть','Închide')}">✕</button></div>
    <div class="filters">
      <label>${t('Какие работы планируете?','Ce lucrări planificați?')}<select id="goal"></select></label>
      <label>${t('Что нужно для вашего сервиса?','Ce echipament căutați?')}<select id="task"></select></label>
      <label>${t('Тип оборудования','Tip de echipament')}<select id="kind"></select></label>
      <label>${t('Минимальная грузоподъёмность, т','Capacitate minimă, t')}<input type="number" min="0" step="any" placeholder="4" id="tons"></label>
      <label>${t('Производитель','Producător')}<select id="brand"></select></label>
      <label>${t('Модель или параметр','Model sau specificație')}<input type="search" id="term" placeholder="${t('Например, 380 В','De exemplu, 380 V')}"></label>
    </div>
    <p role="status"></p><div id="list"></div>
    <div class="actions"><button></button><button class="quote"></button></div>
  </dialog>`;
  const modal = get('dialog'), list = get('#list'), task = get('#task'), kind = get('#kind');
  const brand = get('#brand'), tons = get('#tons'), term = get('#term'), quote = get('.quote');
  const actions = get('.actions button');
  const buttons = new Map();
  const shortcut = document.createElement('button');
  shortcut.className = 'saved';
  shortcut.title = title;
  nav.querySelector('.lang').before(shortcut);
  const css = document.createElement('style');
  css.textContent = `
    .saved{display:flex;align-items:center;gap:4px;font-size:15px;color:#ff812e;min-height:42px}
    .saved:before{content:'♡';font-size:25px}
    .saved:after{display:none}
    @media(max-width:520px){.bar{gap:10px;padding:0 3%}.logo{font-size:21px}.lang{padding:8px}}
    @media(max-width:355px){.bar{gap:6px}.logo{font-size:18px}.lang{padding:6px}}
  `;
  nav.append(css);
  const cartKey='gt-cart-v1';
  const cartTitle=t('Корзина','Coș');
  const icon='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 3h3l3 13h12l2-10H6 M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0"/></svg>';
  const basket=document.createElement('button');
  basket.className='basket';
  basket.innerHTML=icon+'<span></span>';
  basket.setAttribute('aria-haspopup','dialog');
  nav.querySelector('.lang').before(basket);
  css.textContent+=`
    .basket{color:#ff812e;display:flex;align-items:center;justify-content:center;gap:3px;min-width:44px;min-height:44px;font-size:14px}
    .basket:after{display:none}
    @media(max-width:520px){.bar.bar{gap:3px;padding:0 2%}.bar .logo{font-size:19px}}
    @media(max-width:370px){.bar.bar{gap:0}.bar .logo{font-size:17px}.bar .call,.bar .saved,.bar .basket,.bar .toggle{min-width:38px}.bar .logo{letter-spacing:-1px;font-size:16px}}
  `;
  let cart=new Map(),volatile=false,drawer;
  function readCart(){
    if(volatile)return;
    try{
      const values=JSON.parse(localStorage.getItem(cartKey)||'{}');
      cart=new Map(Object.entries(values).filter(([id,n])=>Number.isInteger(n)&&n>0&&n<=999));
    }catch{cart.clear()}
  }
  function paintButton(btn){
    const n=cart.get(btn.dataset.cartId);
    btn.querySelector('span').textContent=n?t('В корзине · ','În coș · ')+n:t('В корзину','Adaugă în coș');
  }
  const kits=[...document.querySelectorAll('#kits [data-kit]')].map(card=>{
    const ids=Array.from(card.querySelectorAll('li a'),link=>link.pathname.slice(base.length));
    const button=card.querySelector('button');
    const label=button.textContent;
    button.hidden=false;
    button.onclick=()=>{
      readCart();
      const added=ids.filter(id=>!cart.has(id));
      for(const id of added)cart.set(id,1);
      if(added.length){
        persistCart();
        window.gtEquipment?.('add_to_cart',added.map(id=>[id,1]),'kit_'+card.dataset.kit);
      }
      refreshCart();
      openCart(null,'kit_'+card.dataset.kit);
    };
    return {button,label,ids};
  });
  function refreshCart(){
    for(const {button,label,ids} of kits){
      button.textContent=ids.every(id=>cart.has(id))?t('Открыть корзину','Deschide coșul')+' →':label;
    }
    const total=[...cart.values()].reduce((a,b)=>a+b,0);
    basket.querySelector('span').textContent=total;
    basket.ariaLabel=cartTitle+' '+total;
    for(const area of [document,root,document.querySelector("gt-recommendations")?.shadowRoot,document.querySelector("gt-recent")?.shadowRoot].filter(Boolean))area.querySelectorAll('[data-cart-id]').forEach(paintButton);
    drawer?.render(cart,volatile);
  }
  function setQty(id,n,placement='cart'){
    const delta=n-(cart.get(id)||0);
    if(delta)window.gtEquipment?.(delta>0?'add_to_cart':'remove_from_cart',[[id,Math.abs(delta)]],placement);
    if(n)cart.set(id,n);else cart.delete(id);
    persistCart();
    refreshCart();
  }
  function persistCart(){
    try{localStorage.setItem(cartKey,JSON.stringify(Object.fromEntries(cart)))}catch{volatile=true}
  }
  async function openCart(id,source="header"){
    if(id&&!cart.has(id))setQty(id,1,source);
    try{
      if(!drawer){
        const {createDrawer}=await import('/assets/picker/cart.js');
        if(!drawer)drawer=createDrawer(t,base,setQty);
      }
      drawer.open();
      window.gtEquipment?.('view_cart',[...cart],source);
      refreshCart();
    }catch{alert(t('Не удалось открыть корзину. Обновите страницу.','Reîncărcați pagina pentru a deschide coșul.'))}
  }
  function cartButton(id,source){
    const btn=document.createElement('button');
    btn.type='button';
    btn.dataset.cartId=id;
    btn.innerHTML=icon+'<span></span>';
    btn.style.cssText='display:inline-flex;align-items:center;justify-content:center;gap:7px;vertical-align:middle;width:auto;max-width:100%;margin:6px 6px 6px 0;padding:12px 14px;border:0;border-radius:8px;background:#ff812e;color:#111;font:bold 16px Arial;cursor:pointer';
    paintButton(btn);
    btn.onclick=()=>openCart(id,source||(btn.getRootNode()===root?mode:'product'));
    return btn;
  }
  basket.onclick=()=>openCart();
  function reloadCart(){readCart();refreshCart()}
  addEventListener('storage',e=>{if(!e.key||e.key===cartKey)reloadCart()});
  addEventListener('pageshow',reloadCart);
  reloadCart();

  let data, saved = [], mode, temporary = false;
  function load() {
    try {
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      saved = Array.isArray(arr) ? [...new Set(arr.filter(k=>typeof k==='string'))] : [];
    } catch {temporary = true}
  }
  function mark(btn,on,compact=false) {
    const label = on ? t('Убрать из избранного','Elimină din favorite') : t('В избранное','Adaugă la favorite');
    btn.setAttribute('aria-pressed',on);
    btn.title = label;
    btn.setAttribute('aria-label',label);
    btn.textContent = compact ? (on?'♥':'♡') : (on?t('♥ В избранном','♥ În favorite'):'♡ '+label);
  }
  function sync() {
    shortcut.textContent = saved.length;
    shortcut.setAttribute('aria-label',title+' '+saved.length);
    buttons.forEach((btn,id)=>mark(btn,saved.includes(id)));
    if (modal.open && data) render();
  }
  function toggle(id) {
    window.gtEquipment?.(saved.includes(id)?'remove_from_wishlist':'add_to_wishlist',[[id,1]],modal.open?mode:'product');
    saved = saved.includes(id) ? saved.filter(x=>x!==id) : [...saved,id];
    try {localStorage.setItem(key, JSON.stringify(saved))} catch {temporary=true}
    sync();
  }
  const labelBrand = id => id.split('/')[0].replace('welding.html','ceegos').toUpperCase();
  function options(el,values,first) {
    el.replaceChildren(new Option(first,''));
    [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,lang)).forEach(v=>el.add(new Option(v,v)));
  }
  const goal=get('#goal');
  const plans=[
    [t('Шиномонтаж и балансировка','Vulcanizare și echilibrare'),['trommelberg/1885.html','trommelberg/cb1448.html','mzb/fl-50.html','ceegos/l-2040.html']],
    [t('Сход-развал и калибровка','Geometrie și calibrare'),['hunter/hawkeye-elite.html','hunter/rx45.html','hunter/ultimate-adas.html']],
    [t('Кузовной ремонт и покраска','Tinichigerie și vopsire'),['yokistar/ys-prs-r.html','yokistar/kalux-o.html','yokistar/ys-d601.html','mzb/fl-50.html','welding.html#CGS-205AL']],
    [t('Технический осмотр','Inspecție tehnică'),['maha/p24814.html','maha/p1956.html','maha/p27475.html']]
  ];
  goal.add(new Option(t('Все направления','Toate domeniile'),''));
  plans.forEach(([name],i)=>goal.add(new Option(name,i)));
  function updateTasks(){
    const all=Object.values(data).map(r=>r.task);
    const tasks=goal.value==='' ? all : plans[goal.value][1].map(k=>data[k]?.task).filter(Boolean);
    if(goal.value==='3') tasks.push(t('Контроль выбросов','Controlul emisiilor'));
    options(task,tasks,t('Выберите категорию','Alegeți categoria'));
    updateTypes();
  }
  goal.onchange=updateTasks;
  function group() {
    return Object.keys(data).filter(id=>data[id].task===task.value);
  }
  function updateTypes() {
    const ids = group();
    options(kind,ids.map(id=>data[id].kind),t('Все типы','Toate tipurile'));
    kind.parentElement.hidden = kind.length<2;
    tons.parentElement.hidden = task.value!==t('Автоподъёмники','Elevatoare');
    tons.value=term.value='';
    updateBrands();
  }
  function updateBrands(){
    options(brand,group().filter(id=>!kind.value||data[id].kind===kind.value).map(labelBrand),t('Все бренды','Toate mărcile'));
    brand.parentElement.hidden = brand.length<3;
    render();
  }
  function capacity(specs){
    for(const [k,v] of Object.entries(specs)){
      if(!/^(Грузоподъёмность|Capacitate de ridicare)/i.test(k))continue;
      const m=v.replace(/\s/g,'').match(/^(\d+(?:[.,]\d+)?)(kg|кг|т|t)$/i);
      if(m)return Number(m[1].replace(',','.')) / (m[2].length===2?1000:1);
    }
    return 0;
  }
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}|[^\p{L}\p{N}]/gu,'');
  function render(){
    const picking=mode==='pick';
    const min=Math.max(0,tons.valueAsNumber||0);
    const ids=picking ? group().filter(id=>{
      const r=data[id];
      return (!kind.value||kind.value===r.kind) && (!brand.value||brand.value===labelBrand(id))
        && (!min||capacity(r.specs)>=min)
        && normalize([r.name,...Object.values(r.specs)].join(' ')).includes(normalize(term.value));
    }) : saved.filter(id=>Object.hasOwn(data,id));
    get('#caption').textContent=picking?pick:title;
    get('.filters').hidden=!picking;
    term.parentElement.hidden=!task.value;
    const prompt=t('Выберите задачу для подбора моделей.','Selectați categoria pentru a vedea modelele.');
    const empty=t('Измените параметры подбора.','Modificați criteriile de selecție.');
    get('p').textContent=(picking&&!task.value?prompt:ids.length?t('Моделей: ','Modele: ')+ids.length:picking?empty:t('Список пуст. Выберите модели для общего запроса цены.','Lista este goală. Alegeți modele pentru o ofertă comună.'))
      +(min&&picking?t(' Учтены только модели с указанной грузоподъёмностью.',' Sunt incluse doar modelele cu capacitate precizată.'):'')
      +(temporary?t(' Хранение в браузере недоступно.',' Salvarea în browser nu este disponibilă.'):'');
    list.replaceChildren();
    for (const id of ids) {
      const r=data[id],row=document.createElement('div');
      row.className='row';
      if(r.image){
        const img=new Image();
        img.alt='';img.loading='lazy';img.src=r.image;row.append(img);
      }
      const info=document.createElement('div'), link=document.createElement('a'), detail=document.createElement('small');
      info.className='info';link.href=base+id;link.textContent=r.name+' →';
      detail.textContent=[r.kind||r.task,...Object.values(r.specs).slice(0,2)].join(' · ');
      info.append(link,detail,cartButton(id));
      if(Object.keys(data).some(k=>k!==id&&data[k].task===r.task))info.append(compareButton(id));
      const btn=document.createElement('button');
      mark(btn,saved.includes(id),true);
      btn.onclick=()=>toggle(id);
      row.append(info,btn);list.append(row);
    }
    actions.textContent=picking?title+' ('+saved.length+')':pick;
    quote.hidden=picking||!ids.length;
    if(!quote.hidden){
      quote.textContent=t('Запросить предложение','Solicită oferta')+' →';
      quote.onclick=async()=>{
        quote.disabled=true;
        try{
          const {showQuote}=await import('/assets/picker/quote.js');
          showQuote(ids.map(id=>({...data[id],id})),t,base);
        }catch{
          quote.textContent=t('Повторить загрузку','Reîncearcă');
        }finally{quote.disabled=false}
      };
    }
  }
  async function open(view){
    mode=view;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    if(!data){
      get('.filters').hidden=get('.actions').hidden=true;
      get('#caption').textContent=view==='pick'?pick:title;
      get('p').textContent=t('Загрузка…','Se încarcă…');
      try{
        const response=await fetch('/assets/picker/'+lang+'.json');
        if(!response.ok)throw Error();
        data=await response.json();
        options(task,Object.values(data).map(r=>r.task),t('Выберите категорию','Alegeți categoria'));
        task.value=data[path]?.task||'';
        get('.actions').hidden=false;
        updateTypes();
      }catch{
        get('p').textContent=t('Не удалось загрузить каталог. Попробуйте снова.','Catalogul nu a putut fi încărcat. Încercați din nou.');
        return;
      }
    }
    render();
  }
  shortcut.onclick=()=>open('saved');
  actions.onclick=()=>open(mode==='pick'?'saved':'pick');
  get('.top button').onclick=()=>modal.close();
  task.onchange=updateTypes;
  kind.onchange=updateBrands;
  brand.onchange=tons.oninput=term.oninput=render;
  function compareButton(id){
    const btn=document.createElement('button');
    btn.type='button';
    btn.textContent=t('Сравнить модели','Compară modelele');
    btn.setAttribute('aria-haspopup','dialog');
    btn.style.cssText='display:inline-block;width:auto;margin:6px 0;padding:12px;border:1px solid #70757a;color:white;background:#25282b;border-radius:8px;font:bold 15px Arial;cursor:pointer';
    btn.onclick=async()=>{
      btn.disabled=true;
      try{
        if(!window.gtCompare)await import('/assets/compare/view.js');
        const catalog=data||await fetch('/assets/picker/'+lang+'.json').then(r=>r.json());
        await window.gtCompare(catalog,id,saved);
      }catch{
        btn.textContent=t('Повторить сравнение','Reîncearcă comparația');
      }finally{btn.disabled=false}
    };
    return btn;
  }
  function addButton(after,id){
    const button=document.createElement('button');
    button.type='button';
    button.style.cssText='display:inline-block;width:auto;margin:12px 0;padding:12px 16px;border:1px solid #ff812e;color:white;background:#25282b;border-radius:8px;font:bold 16px Arial;cursor:pointer';
    if(id){
      buttons.set(id,button);
      button.onclick=()=>toggle(id);
    }else{
      button.textContent=pick+' →';
      button.style.background='#ff812e';button.style.color='#111';
      button.onclick=()=>open('pick');
    }
    if(id)after.after(button);
    else after.append(button);
    if(id)button.before(cartButton(id));
    if(id && !/hunter\/(ultimate-adas|hunternet)/.test(id)){
      const compare=compareButton(id);
      compare.style.marginInlineStart='6px';
      button.after(compare);
    }
  }
  const row=document.querySelector('#equipment .store-row');
  if(row)addButton(row);
  if(/^(ceegos|maha|hunter|trommelberg|mzb|yokistar)\/[^/]+\.html$/.test(path))addButton(document.querySelector('h1'),path);
  if(path==='welding.html')document.querySelectorAll('article[id] h2').forEach(h=>addButton(h,path+'#'+h.closest('article').id));
  if(buttons.size)import('/assets/picker/recommendations.js')
    .then(({recommend})=>recommend(path,base,t,cartButton))
    .catch(error=>console.warn('Recommendations unavailable',error));
  if(buttons.size||row)import('/assets/picker/recent.js')
    .then(({recent})=>recent(path,base,t,cartButton,buttons))
    .catch(error=>console.warn('Recently viewed unavailable',error));
  if(buttons.size)import('/assets/picker/support.js')
    .then(({addSupport})=>addSupport(path,t))
    .catch(error=>console.warn('Service information unavailable',error));
  function refresh(){if(!temporary)load();sync()}
  addEventListener('storage',e=>{if(e.key===key||!e.key)refresh()});
  addEventListener('pageshow',refresh);
  refresh();
})();
