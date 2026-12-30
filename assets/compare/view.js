(() => {
  const ro = document.documentElement.lang === 'ro';
  const t = (a,b) => ro ? b : a;
  const cache = new Map();
  async function details(id, item) {
    const [brand,file] = id.split('/');
    if (!file) return item.specs;
    if (!cache.has(brand)) cache.set(brand,
      fetch('/assets/compare/'+brand+'-'+document.documentElement.lang+'.json')
        .then(r=>r.json()).catch(()=>{cache.delete(brand);return {}}));
    const full = (await cache.get(brand))[file]?.[1];
    const specs={...item.specs,...full};
    // Shared fields from the three alignment product pages.
    const alignment={
      'hunter/hawkeye-elite.html':['WinAlign®','QuickGrip®',t('До 940 мм','Până la 940 mm')],
      'hunter/proalign.html':['ProAlign®','QuickGrip®',t('До 940 мм','Până la 940 mm')],
      'hunter/pa200-proalign.html':['ProAlign 2',t('Штатные захваты для дисков 10–24,5″','Cleme standard pentru jante 10–24,5″'),t('534–1016 мм с комплектом 20-1789-1','534–1016 mm cu kitul 20-1789-1')]
    }[id];
    if(!alignment)return specs;
    const wall=t('Монтаж камер у стены','Montarea camerelor lângă perete');
    if(specs[wall]?.includes('25 mm')||specs[wall]?.includes('25 мм'))specs[wall]=t('Отступ около 25 мм','Distanță de circa 25 mm');
    delete specs[t('Внешний диаметр шины для QuickGrip','Diametrul exterior al anvelopei pentru QuickGrip')];
    delete specs[t('Наружный диаметр шины для захватов 20-1789-1','Diametrul exterior al anvelopei pentru kitul 20-1789-1')];
    return {
      [t('Программа','Software')]:alignment[0],
      [t('Крепление мишеней','Fixarea țintelor')]:alignment[1],
      [t('Наружный диаметр шины','Diametrul exterior al anvelopei')]:alignment[2],
      ...specs
    };
  }
  function normalized(value) {
    const s = value.replace(/ \(CE\)$/,'').toLowerCase().replace(/\s/g,'').replace(',','.').replace(/мм$/,'mm').replace(/кг$/,'kg');
    return /^\d+(\.\d+)?[тt]$/.test(s) ? parseFloat(s)*1000+'kg' : s;
  }
  window.gtCompare = async (data, first, saved) => {
    const item=data[first];
    const candidates=Object.keys(data).filter(k=>data[k].task===item.task && k!==first);
    const preferred=saved.filter(k=>candidates.includes(k));
    candidates.sort((a,b)=>Number(data[b].kind===item.kind)-Number(data[a].kind===item.kind)
      ||data[a].name.localeCompare(data[b].name));
    const choices=[...new Set([...preferred,...candidates])];
    if(!choices.length)return;
    const host=document.createElement('div');
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=`<style>
    *{box-sizing:border-box}
    dialog{width:min(1040px,97vw);max-width:97vw;max-height:93dvh;padding:0;border:1px solid #484c50;border-radius:15px;background:#191b1d;color:white;font:16px/1.4 Arial;text-align:left;letter-spacing:normal;overscroll-behavior:contain}
    dialog::backdrop{background:#000c}
    header,footer,section{padding:16px 22px}
    header{position:sticky;top:0;background:#191b1d;border-bottom:1px solid #494c50}
    .bar,footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    h2{font:bold clamp(19px,3vw,28px) Arial;letter-spacing:-.04em;margin:0}
    button,select,footer a{background:#292c30;color:white;border:1px solid #666;border-radius:8px;cursor:pointer;font:bold 15px Arial;padding:11px;min-height:44px}
    button:hover,select:hover{border-color:#ff812e}
    button{width:44px;font-size:20px;padding:0}
    .grid{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));gap:14px;overflow-wrap:anywhere}
    .models{margin:14px 0}
    .models>div{display:flex;flex-direction:column;justify-content:space-between}
    .models>.add{grid-column:1/-1}
    .models select{min-width:0;max-width:100%}
    .models>.add select{margin:0;text-align:center;background:transparent;border:1px dashed #797b7d}
    a{color:white;text-decoration:none;font-weight:bold}
    img{display:block;width:100%;height:96px;object-fit:contain;background:white;border-radius:8px;margin-bottom:7px}
    select{width:100%;margin-top:6px;color:#ffa15c}
    label,small{color:#cbd0d5;font-size:14px}
    input{accent-color:#ff812e;width:18px;height:18px;vertical-align:middle}
    section:nth-child(odd){background:#24272a}
    section{border-bottom:1px solid #36393c}
    section .grid{margin-top:6px}
    .diff small,.diff span:not(.missing){color:#ff9a50;font-weight:bold}
    .missing{color:#969ea6}
    footer a{background:#ff812e;color:#101214;text-align:center;border:none}
    @media(max-width:640px){
      header,footer,section{padding:10px}
      .grid{gap:7px;font-size:13px}
      .models{margin:8px 0}
      img{height:58px}
      select{padding:3px;font-size:13px}
      small,label{font-size:13px}
      footer a{width:100%}
    }
    @media(max-height:620px){header{position:static}img{display:none}}
    </style>
    <dialog aria-labelledby="title"><header>
      <div class="bar"><h2 id="title">${t('Сравнение моделей','Compararea modelelor')}</h2><button aria-label="${t('Закрыть','Închide')}">×</button></div>
      <div class="grid models"></div>
      <div class="bar"><label><input type="checkbox"> ${t('Только отличия','Doar diferențele')}</label>
      <small>${t('— нет данных','— fără date')}</small></div>
    </header><main aria-live="polite"></main>
    <footer><small></small><a target="_blank" rel="noopener">${t('Запросить цены в WhatsApp','Cere prețuri pe WhatsApp')} →</a></footer></dialog>`;
    document.body.append(host);
    const get=s=>root.querySelector(s);
    const dialog=get('dialog'), list=get('main'), filter=get('input');
    const ids=[first,choices[0],preferred[1]||''];
    let revision=0;
    function models(){
      const box=get('.models');
      box.replaceChildren();
      dialog.style.setProperty('--cols',ids[2]?3:2);
      for(let i=0;i<(choices.length>1?3:2);i++){
        const col=document.createElement('div'), id=ids[i];
        if(id){
          const link=document.createElement('a'), img=document.createElement('img');
          link.href=t('/','/ro/')+id;
          img.src=data[id].image;img.alt='';
          link.append(img,data[id].name);col.append(link);
        }
        if(i){
          const sel=document.createElement('select');
          sel.setAttribute('aria-label',t('Модель ','Model ')+(i+1));
          if(i===2)sel.add(new Option(id?t('Убрать третью','Elimină al treilea'):t('+ Модель','+ Model'),''));
          for(const key of choices)if(key===id||!ids.includes(key))sel.add(new Option(data[key].name.replace(/^hunter /i,''),key));
          sel.value=id;
          sel.onchange=()=>{ids[i]=sel.value;compareEvent();models();render();box.querySelectorAll('select')[i-1].focus()};
          if(!id)col.className='add';
          col.append(sel);
        }
        box.append(col);
      }
    }
    async function render(){
      const current=++revision, keys=ids.filter(Boolean);
      dialog.scrollTop=0;
      get('footer small').textContent=item.task;
      const msg=t('Здравствуйте! Прошу указать цены и сроки поставки.','Bună ziua! Doresc prețurile și termenele de livrare.');
      get('footer a').href='https://wa.me/37378222266?text='+encodeURIComponent([msg,...keys.map(k=>data[k].name)].join('\n'));
      list.textContent=t('Загрузка…','Se încarcă…');
      const specs=await Promise.all(keys.map(k=>details(k,data[k])));
      if(current!==revision)return;
      list.replaceChildren();
      const rows=new Map();
      specs.forEach((spec,i)=>{
        for(const [label,value] of Object.entries(spec)){
          const name=label.replace(/ \(CE\)$/,'');
          if(!rows.has(name))rows.set(name,Array(keys.length).fill(''));
          rows.get(name)[i]=String(value)+(name!==label?' (CE)':'');
        }
      });
      const count=arr=>arr.filter(Boolean).length;
      for(const [label,values] of [...rows].sort((a,b)=>count(b[1])-count(a[1]))){
        const different=new Set(values.filter(Boolean).map(normalized)).size>1;
        if(filter.checked&&!different)continue;
        const row=document.createElement('section'), title=document.createElement('small'), grid=document.createElement('div');
        title.textContent=label;grid.className='grid';
        if(different)row.className='diff';
        for(const value of values){
          const cell=document.createElement('span');
          cell.textContent=value||'—';
          if(!value)cell.className='missing';
          grid.append(cell);
        }
        row.append(title,grid);list.append(row);
      }
      if(!list.children.length)list.textContent=t('Нет различий по общим параметрам.','Nu există diferențe între parametrii comuni.');
    }
    get('button').onclick=()=>dialog.close();
    dialog.onclose=()=>host.remove();
    filter.onchange=render;
    function compareEvent(){
      window.gtEquipment?.('compare_items',ids.filter(Boolean).map(k=>[k,1]),'comparison');
    }
    models();dialog.showModal();render();compareEvent();
  };
})();
