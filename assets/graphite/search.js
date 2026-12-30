(() => {
  const form=document.querySelector('#gt-search');
  if(!form)return;
  const input=form.querySelector('input'), results=form.querySelector('#gt-results');
  const ro=document.documentElement.lang==='ro';
  const t=(ru,rom)=>ro?rom:ru;
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
  const synonyms={
    hunter:'хантер',ceegos:'чеегос сигос',maha:'маха',trommelberg:'троммельберг троммелберг',
    yokistar:'йокистар ёкистар',mzb:'мзб'
  };
  const aliases={
    'Сход-развал':'развал схождение развалсхождение',
    'Балансировочные стенды':'балансировка балансировки',
    'Окрасочные камеры':'покрасочная камера покраска малярная',
    'Автоподъёмники':'подъемник лифт',
    'Шиномонтажные станки':'шиномонтаж шиномонтажный станок',
    'Зоны подготовки':'зона подготовки',
    'Инфракрасные сушки':'ик сушка инфракрасная',
    'Elevatoare':'elevator auto',
    'Geometria roților':'geometrie roti reglaj directie',
    'Cabine de vopsire':'cabina de vopsit vopsitorie',
    'Mașini de dejantat':'vulcanizare dejantare',
    'Mașini de echilibrat':'echilibrare roti balansare',
    'Zone de pregătire':'zona pregatire',
    'Uscătoare cu infraroșu':'uscator infrarosu'
  };
  input.setAttribute('role','combobox');
  input.setAttribute('aria-controls',results.id);
  input.setAttribute('aria-expanded','false');
  input.setAttribute('aria-autocomplete','list');
  results.setAttribute('role','listbox');
  results.setAttribute('aria-label',t('Результаты поиска','Rezultatele căutării'));
  const status=document.createElement('div');
  status.setAttribute('role','status');
  status.style.cssText='position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden';
  form.append(status);
  let active=-1, loading=false, loaded=false, links=[], more;
  function build(data){
    const names=new Map((window.gtCatalog||[]).map(([name,url])=>[url,name]));
    for(const [url,item] of Object.entries(data))if(!names.has(url))names.set(url,item.name);
    return [...names].map(([url,old])=>{
      const item=data[url],name=item?.name||old;
      const brand=url.startsWith('welding')?'ceegos':url.split(/[./]/)[0];
      const task=item?.task||'';
      const code=normalize(url.split('#').pop().split('/').pop().replace(/\.html$/,''));
      const extra=[old,task,item?.kind,aliases[task],synonyms[brand],
        url.includes('#hunter-balance')?'балансировка балансировки':''].join(' ');
      const tokens=(name+' '+old+' '+code).toLowerCase().split(/[^\p{L}\p{N}]+/u).map(normalize);
      return {url,name,task,image:item?.image,code,label:normalize(name),extra:normalize(extra),tokens};
    });
  }
  let index=build({});
  async function enrich(){
    if(loading||loaded)return;
    loading=true;
    try{
      const response=await fetch('/assets/picker/'+t('ru','ro')+'.json');
      if(!response.ok)throw Error();
      index=build(await response.json());
      loaded=true;
    }catch{ /* The original text index remains available offline. */ }
    finally{loading=false}
    if(!results.hidden&&active<0&&document.activeElement===input)show();
  }
  function close(){
    active=-1;
    results.hidden=true;
    input.removeAttribute('aria-activedescendant');
    input.setAttribute('aria-expanded','false');
    status.textContent='';
  }
  function select(i){
    if(active>=0)links[active].setAttribute('aria-selected','false');
    active=i;
    const link=links[i];
    link.setAttribute('aria-selected','true');
    input.setAttribute('aria-activedescendant',link.id);
    link.scrollIntoView({block:'nearest'});
  }
  function show(){
    close();
    const words=input.value.split(/\s+/).map(normalize).filter(Boolean);
    if(!words.length)return;
    const query=words.join('');
    const matches=[];
    for(const item of index){
      const {code,label,extra}=item;
      if(words.some(w=>(w==='elite'||w==='lite')&&!item.tokens.includes(w)))continue;
      if(!words.every(w=>label.includes(w)||code.includes(w)||extra.includes(w)))continue;
      const score=code===query||label===query?0:label.endsWith(query)?1:
        code.startsWith(query)?2:label.includes(query)?3:words.every(w=>label.includes(w))?4:5;
      matches.push({item,score});
    }
    matches.sort((a,b)=>a.score-b.score);
    results.replaceChildren();
    links=[];
    const count=t('Найдено','Rezultate')+' · '+matches.length;
    const message=matches.length?count:loading?t('Поиск…','Se caută…'):
      t('Ничего не найдено. Попробуйте другую модель.','Niciun rezultat. Încercați alt model.');
    status.textContent=message;
    const heading=document.createElement('div');
    heading.textContent=message;
    heading.setAttribute('role','presentation');
    results.append(heading);
    function appendBatch(){
      for(const {item} of matches.slice(links.length,links.length+12)){
        const link=document.createElement('a');
        link.href=item.url;
        link.tabIndex=-1;
        link.id='gt-hit-'+links.length;
        link.setAttribute('role','option');
        link.setAttribute('aria-selected','false');
        const box=document.createElement('span');
        box.textContent='↗';
        box.setAttribute('aria-hidden','true');
        if(item.image){
          const image=new Image();
          image.alt='';image.loading='lazy';
          image.onerror=()=>{box.textContent='↗'};
          image.src=item.url==='hunter/hawkeye-elite.html'?'/assets/hunter/elite/mobile.webp':item.image;
          box.replaceChildren(image);
        }
        const title=document.createElement('b'),sub=document.createElement('small');
        title.textContent=item.name;
        sub.textContent=item.task||t('Каталог','Catalog');
        title.append(sub);
        link.append(box,title);
        if(item.image)link.onclick=()=>window.gtEquipment?.('select_item',[[item.url,1]],'search');
        results.append(link);links.push(link);
      }
    }
    more=appendBatch;
    appendBatch();
    results.onscroll=()=>{
      if(results.scrollTop+results.clientHeight>=results.scrollHeight-120)appendBatch();
    };
    results.hidden=false;
    results.scrollTop=0;
    input.setAttribute('aria-expanded','true');
  }
  input.addEventListener('focus',()=>{enrich();show()});
  input.addEventListener('input',()=>{enrich();show()});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(results.hidden)show();
    if(!results.hidden&&links.length)links[Math.max(active,0)].click();
    else input.focus();
  });
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    if(results.hidden)show();
    if(results.hidden||!links.length)return;
    const next=active+(e.key==='ArrowDown'?1:-1);
    if(next===links.length)more();
    select(Math.min(links.length-1,Math.max(0,next)));
  });
  results.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  results.addEventListener('mousedown',e=>e.preventDefault());
  form.addEventListener('focusout',e=>{if(!form.contains(e.relatedTarget))close()});
  document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))close()});
})();
