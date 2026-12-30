import {showQuote} from './quote.js';

export function createDrawer(t,base,setQty){
  const host=document.createElement('div');
  document.body.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    *{box-sizing:border-box}
    dialog{margin:0 0 0 auto;border:0;padding:0;width:min(510px,100%);max-width:100%;height:100dvh;max-height:100dvh;background:#1d2023;color:white;font:16px/1.4 Arial;box-shadow:-20px 0 50px #0005;overscroll-behavior:contain}
    dialog[open]{display:flex;flex-direction:column}
    dialog::backdrop{background:#08090b88}
    header,article,.qty,section{display:flex;align-items:center;justify-content:space-between}
    header,footer{padding:18px 26px}
    header{border-bottom:1px solid #424549}
    h2{font-size:30px;letter-spacing:-1px;margin:0}
    span,strong{color:#ff862e}
    main{overflow:auto;flex:1;padding:0 26px;overscroll-behavior:contain}
    article{gap:17px;padding:21px 0;border-bottom:1px solid #404447}
    article div:first-of-type{flex:1;min-width:0;overflow-wrap:anywhere}
    img{width:104px;height:96px;object-fit:contain;background:white;border-radius:9px}
    small,p{color:#bec4ca;font-size:14px}
    a{display:block;font-weight:bold;font-size:18px;color:white;text-decoration:none;margin:4px 0 10px}
    button{cursor:pointer;color:#dbe0e3;background:none;border:0;min-height:44px;min-width:44px;font:20px Arial}
    button:hover:not(:disabled),a:hover{color:#ff923e}
    button:disabled{opacity:.45}
    header button{font-size:30px}
    .qty{width:126px;border:1px solid #51565a;border-radius:8px}
    footer{border-top:1px solid #404447}
    footer button{width:100%;font:bold 16px Arial;border-radius:9px}
    #quote,#pdf{min-height:52px;margin-top:12px}
    #quote,#quote:hover{background:#ff8124;color:#111}
    #pdf{border:1px solid #666}
    p:empty{display:none}
    @media(max-width:510px){header,footer{padding:12px 16px}main{padding:0 16px}article{gap:10px;padding:16px 0}img{width:22vw;height:80px}a{font-size:16px}small,section{font-size:13px}}
    @media(max-height:540px){dialog[open]{display:block}main{overflow:visible}}
  </style><dialog aria-labelledby="cart-title">
  <header><h2 id="cart-title">${t('Корзина','Coș')} <span></span></h2><button aria-label="${t('Закрыть','Închide')}">×</button></header>
  <main></main><footer><div hidden><section><b></b><strong>${t('Цена по запросу','Preț la cerere')}</strong></section>
  <button id="quote">${t('Запросить предложение','Solicită oferta')} →</button>
  <button id="pdf">↓　${t('Скачать подборку в PDF','Descarcă selecția în PDF')}</button></div>
  <p role="status"></p><button id="back">←　${t('Продолжить выбор','Continuă selecția')}</button></footer></dialog>`;
  const get=s=>root.querySelector(s);
  const dialog=get('dialog'),list=get('main'),pdf=get('#pdf'),status=get('p');
  let data,entries,loading;
  const unit=t('шт.','buc.');
  const items=()=>entries.map(([id,n])=>({...data[id],id,qty:n+' '+unit,
    image:id==='hunter/hawkeye-elite.html'?'/assets/hunter/elite/mobile.webp':data[id].image}));
  get('header button').onclick=get('#back').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.clientX<dialog.getBoundingClientRect().left)dialog.close()};
  get('#quote').onclick=()=>showQuote(items(),t,base,{entries,setQty});
  pdf.onclick=async()=>{
    const selection=items();
    pdf.disabled=true;
    status.textContent=t('Готовим PDF…','Generăm PDF…');
    try{
      const {download}=await import('./selection.js');
      await download(selection,'',t,base);
      window.gtEquipment?.('selection_pdf_download',selection.map(i=>[i.id,parseInt(i.qty,10)]),'cart');
      status.textContent='';
    }catch{status.textContent=t('Не удалось создать PDF. Попробуйте снова.','Încercați din nou pentru a genera PDF-ul.')}
    finally{pdf.disabled=false}
  };
  async function render(cart,temporary){
    if(!dialog.open)return;
    if(!data){
      list.textContent=t('Загрузка…','Se încarcă…');
      try{
        loading??=fetch('/assets/picker/'+document.documentElement.lang+'.json').then(r=>r.json());
        data=await loading;
      }catch{
        loading=null;
        list.textContent=t('Не удалось загрузить каталог. Откройте корзину ещё раз.','Redeschideți coșul pentru a încărca catalogul.');
        return;
      }
    }
    entries=[...cart].filter(([id])=>Object.hasOwn(data,id));
    const total=entries.reduce((sum,[,n])=>sum+n,0);
    get('span').textContent='· '+total;
    get('section b').textContent=t('Моделей','Modele')+' · '+entries.length+' / '+total+' '+unit;
    get('footer div').hidden=!total;
    if(!pdf.disabled)status.textContent=temporary?t('Корзина сохранится только до перезагрузки страницы.','Coșul este disponibil doar până la reîncărcare.'):'';
    const scroll=list.scrollTop;
    list.replaceChildren();
    if(!total)list.textContent=t('Корзина пока пуста. Добавьте товары из каталога или избранного.','Coșul este gol. Adăugați produse din catalog sau din favorite.');
    for(const item of items()){
      const {id,name}=item,n=cart.get(id);
      const row=document.createElement('article');
      row.innerHTML='<img alt=""><div><small></small><a></a><div class="qty"><button>−</button><output></output><button>+</button></div></div><button><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/></svg></button>';
      const find=s=>row.querySelector(s);
      find('img').src=item.image;find('small').textContent=item.kind||item.task;
      find('a').href=base+id;find('a').textContent=name;
      find('output').value=n;
      const [minus,plus,remove]=row.querySelectorAll('button');
      minus.ariaLabel=t('Уменьшить','Scade')+' '+name;
      plus.ariaLabel=t('Увеличить','Adaugă')+' '+name;
      remove.ariaLabel=t('Удалить','Elimină')+' '+name;
      minus.disabled=n===1;plus.disabled=n===999;
      const index=list.childElementCount;
      function change(value,button){
        setQty(id,value);
        const next=list.children[index]?.querySelectorAll('button')[button];
        (next&&!next.disabled?next:get('header button')).focus({preventScroll:true});
      }
      minus.onclick=()=>change(n-1,0);
      plus.onclick=()=>change(n+1,1);
      remove.onclick=()=>change(0,2);
      list.append(row);
    }
    list.scrollTop=scroll;
  }
  return {render,open(){dialog.showModal();list.scrollTop=0}};
}
